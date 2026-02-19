import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: string
    } & DefaultSession['user']
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
  }
}

export type UserRole = 'ADMIN' | 'TRAINER' | 'VIEWER'

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'

export type WorkshopCategory = 'workshop' | 'assembly' | 'event' | 'training'

export interface FormField {
  id: string
  type: 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'date' | 'email' | 'tel'
  label: string
  required?: boolean
  placeholder?: string
  options?: string[]
  min?: number
  max?: number
}
