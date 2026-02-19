import { google } from 'googleapis'
import { prisma } from './prisma'

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
)

export function getAuthUrl() {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar'],
    prompt: 'consent',
  })
}

export async function getCalendarClient(userId: string) {
  const token = await prisma.googleCalendarToken.findUnique({
    where: { userId },
  })

  if (!token) {
    return null
  }

  oauth2Client.setCredentials({
    access_token: token.accessToken,
    refresh_token: token.refreshToken,
    expiry_date: token.expiresAt.getTime(),
  })

  // Handle token refresh
  oauth2Client.on('tokens', async (tokens) => {
    await prisma.googleCalendarToken.update({
      where: { userId },
      data: {
        accessToken: tokens.access_token!,
        ...(tokens.refresh_token && { refreshToken: tokens.refresh_token }),
        expiresAt: new Date(tokens.expiry_date!),
      },
    })
  })

  return google.calendar({ version: 'v3', auth: oauth2Client })
}

export async function createCalendarEvent(
  userId: string,
  booking: {
    title: string
    description: string
    date: Date
    startTime: string
    endTime: string
    location?: string
  }
) {
  const calendar = await getCalendarClient(userId)
  if (!calendar) return null

  const token = await prisma.googleCalendarToken.findUnique({
    where: { userId },
  })

  const [startHour, startMin] = booking.startTime.split(':').map(Number)
  const [endHour, endMin] = booking.endTime.split(':').map(Number)

  const startDate = new Date(booking.date)
  startDate.setHours(startHour, startMin, 0)

  const endDate = new Date(booking.date)
  endDate.setHours(endHour, endMin, 0)

  const event = await calendar.events.insert({
    calendarId: token?.calendarId || 'primary',
    requestBody: {
      summary: booking.title,
      description: booking.description,
      start: {
        dateTime: startDate.toISOString(),
        timeZone: 'Europe/London',
      },
      end: {
        dateTime: endDate.toISOString(),
        timeZone: 'Europe/London',
      },
      location: booking.location,
    },
  })

  return event.data.id
}

export async function deleteCalendarEvent(userId: string, eventId: string) {
  const calendar = await getCalendarClient(userId)
  if (!calendar) return

  const token = await prisma.googleCalendarToken.findUnique({
    where: { userId },
  })

  await calendar.events.delete({
    calendarId: token?.calendarId || 'primary',
    eventId,
  })
}

export async function handleOAuthCallback(code: string, userId: string) {
  const { tokens } = await oauth2Client.getToken(code)

  await prisma.googleCalendarToken.upsert({
    where: { userId },
    update: {
      accessToken: tokens.access_token!,
      refreshToken: tokens.refresh_token || '',
      expiresAt: new Date(tokens.expiry_date!),
    },
    create: {
      userId,
      accessToken: tokens.access_token!,
      refreshToken: tokens.refresh_token || '',
      expiresAt: new Date(tokens.expiry_date!),
    },
  })

  return tokens
}
