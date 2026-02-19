import Link from 'next/link'
import { BookOpen, Users, MapPin, Calendar, ClipboardList, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-900" />
        <div className="relative max-w-6xl mx-auto px-4 py-20 text-center">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm text-white">
              <BookOpen className="h-8 w-8" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            School Workshop Bookings
          </h1>
          <p className="text-xl text-primary-100 max-w-2xl mx-auto mb-8">
            Inspiring educational workshops delivered directly to your school.
            Browse, book, and manage workshops all in one place.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/book" className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary-700 shadow-lg hover:bg-primary-50 transition-colors">
              Browse Workshops
            </Link>
            <Link href="/login" className="inline-flex items-center justify-center rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors">
              Staff Login
            </Link>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">Everything you need to manage school bookings</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: BookOpen,
              title: 'Workshop Management',
              description: 'Create and manage workshops, assemblies, events, and staff training sessions with full detail control.',
            },
            {
              icon: ClipboardList,
              title: 'Custom Booking Forms',
              description: 'Build tailored booking forms for different workshop types. Collect exactly the information you need from schools.',
            },
            {
              icon: Users,
              title: 'Trainer Management',
              description: 'Manage your team of trainers, their specialties, availability, and regional coverage.',
            },
            {
              icon: MapPin,
              title: 'Regional Coverage',
              description: 'Organise workshops by geographical regions. Assign trainers to specific coverage areas.',
            },
            {
              icon: Calendar,
              title: 'Google Calendar Sync',
              description: 'Automatically sync confirmed bookings to Google Calendar. Keep trainers informed and organised.',
            },
            {
              icon: Shield,
              title: 'Role-Based Access',
              description: 'Full admin, trainer, and viewer roles. Each user sees only what they need to do their job.',
            },
          ].map((feature) => (
            <div key={feature.title} className="text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 mx-auto mb-4">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to book a workshop?</h2>
          <p className="text-gray-600 mb-6">
            Browse our selection of educational workshops and submit a booking request in minutes.
          </p>
          <Link href="/book" className="btn-primary text-base px-8 py-3">
            View Available Workshops
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
          <p>School Workshop Bookings System</p>
        </div>
      </footer>
    </div>
  )
}
