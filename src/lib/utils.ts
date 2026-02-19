export function generateReferenceNumber(): string {
  const prefix = 'BK'
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} mins`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(price)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateShort(date: Date | string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export const BOOKING_STATUSES = {
  PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  CONFIRMED: { label: 'Confirmed', color: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
  COMPLETED: { label: 'Completed', color: 'bg-blue-100 text-blue-800' },
} as const

export const WORKSHOP_CATEGORIES = {
  workshop: { label: 'Workshop', color: 'bg-blue-100 text-blue-800' },
  assembly: { label: 'Assembly', color: 'bg-purple-100 text-purple-800' },
  event: { label: 'Event', color: 'bg-green-100 text-green-800' },
  training: { label: 'Staff Training', color: 'bg-orange-100 text-orange-800' },
} as const

export const AGE_RANGES = [
  'EYFS',
  'KS1',
  'KS2',
  'KS3',
  'KS4',
  'KS5',
  'All',
] as const
