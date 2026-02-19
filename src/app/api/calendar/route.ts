import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getAuthUrl, handleOAuthCallback } from '@/lib/calendar'
import { prisma } from '@/lib/prisma'

// Get Google Calendar auth URL
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  // Handle OAuth callback
  if (action === 'callback') {
    const code = searchParams.get('code')
    if (!code) {
      return NextResponse.json({ error: 'Missing authorization code' }, { status: 400 })
    }

    try {
      await handleOAuthCallback(code, session.user.id)
      return NextResponse.redirect(new URL('/settings?calendar=connected', request.url))
    } catch (err) {
      return NextResponse.json({ error: 'Failed to connect Google Calendar' }, { status: 500 })
    }
  }

  // Check if already connected
  if (action === 'status') {
    const token = await prisma.googleCalendarToken.findUnique({
      where: { userId: session.user.id },
      select: { calendarId: true, updatedAt: true },
    })

    return NextResponse.json({
      connected: !!token,
      calendarId: token?.calendarId,
      lastSync: token?.updatedAt,
    })
  }

  // Generate auth URL
  if (!process.env.GOOGLE_CLIENT_ID) {
    return NextResponse.json({
      error: 'Google Calendar integration is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env',
    }, { status: 400 })
  }

  const authUrl = getAuthUrl()
  return NextResponse.json({ authUrl })
}

// Disconnect Google Calendar
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await prisma.googleCalendarToken.deleteMany({
    where: { userId: session.user.id },
  })

  return NextResponse.json({ message: 'Google Calendar disconnected' })
}
