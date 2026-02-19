import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create default admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@schoolbookings.com' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@schoolbookings.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  })

  // Create trainer users
  const trainerPassword = await bcrypt.hash('trainer123', 12)
  const trainer1User = await prisma.user.upsert({
    where: { email: 'sarah@schoolbookings.com' },
    update: {},
    create: {
      name: 'Sarah Johnson',
      email: 'sarah@schoolbookings.com',
      passwordHash: trainerPassword,
      role: 'TRAINER',
    },
  })

  const trainer2User = await prisma.user.upsert({
    where: { email: 'james@schoolbookings.com' },
    update: {},
    create: {
      name: 'James Williams',
      email: 'james@schoolbookings.com',
      passwordHash: trainerPassword,
      role: 'TRAINER',
    },
  })

  // Create regions
  const regions = await Promise.all([
    prisma.region.upsert({
      where: { name: 'North West' },
      update: {},
      create: { name: 'North West', description: 'Greater Manchester, Lancashire, Merseyside, Cheshire', color: '#3b82f6' },
    }),
    prisma.region.upsert({
      where: { name: 'North East' },
      update: {},
      create: { name: 'North East', description: 'Tyne and Wear, Durham, Northumberland', color: '#10b981' },
    }),
    prisma.region.upsert({
      where: { name: 'Yorkshire' },
      update: {},
      create: { name: 'Yorkshire', description: 'West Yorkshire, South Yorkshire, North Yorkshire', color: '#f59e0b' },
    }),
    prisma.region.upsert({
      where: { name: 'Midlands' },
      update: {},
      create: { name: 'Midlands', description: 'West Midlands, East Midlands, Staffordshire', color: '#ef4444' },
    }),
    prisma.region.upsert({
      where: { name: 'South East' },
      update: {},
      create: { name: 'South East', description: 'London, Kent, Surrey, Sussex', color: '#8b5cf6' },
    }),
  ])

  // Create trainers
  const trainer1 = await prisma.trainer.upsert({
    where: { userId: trainer1User.id },
    update: {},
    create: {
      userId: trainer1User.id,
      bio: 'Experienced STEM educator with 10+ years in primary school workshops.',
      phone: '07700 900001',
      specialties: JSON.stringify(['STEM', 'Computing', 'Robotics']),
    },
  })

  const trainer2 = await prisma.trainer.upsert({
    where: { userId: trainer2User.id },
    update: {},
    create: {
      userId: trainer2User.id,
      bio: 'Creative arts specialist focusing on drama and wellbeing workshops.',
      phone: '07700 900002',
      specialties: JSON.stringify(['Drama', 'Wellbeing', 'PSHE']),
    },
  })

  // Assign trainers to regions
  await prisma.trainerRegion.createMany({
    data: [
      { trainerId: trainer1.id, regionId: regions[0].id },
      { trainerId: trainer1.id, regionId: regions[2].id },
      { trainerId: trainer2.id, regionId: regions[0].id },
      { trainerId: trainer2.id, regionId: regions[1].id },
      { trainerId: trainer2.id, regionId: regions[3].id },
    ],
    skipDuplicates: true,
  })

  // Create a default booking form
  const defaultForm = await prisma.bookingForm.upsert({
    where: { id: 'default-form' },
    update: {},
    create: {
      id: 'default-form',
      name: 'Standard School Booking Form',
      description: 'Default form for school workshop bookings',
      fields: JSON.stringify([
        {
          id: 'year_groups',
          type: 'select',
          label: 'Year Group(s)',
          required: true,
          options: ['Reception', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6', 'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Mixed'],
        },
        {
          id: 'num_classes',
          type: 'number',
          label: 'Number of Classes',
          required: true,
          min: 1,
          max: 10,
        },
        {
          id: 'room_available',
          type: 'select',
          label: 'Room Available',
          required: true,
          options: ['Hall', 'Classroom', 'Outdoor Space', 'ICT Suite', 'Other'],
        },
        {
          id: 'equipment_available',
          type: 'checkbox',
          label: 'Equipment Available',
          options: ['Projector', 'Interactive Whiteboard', 'Wi-Fi', 'Tables & Chairs', 'Floor Space'],
        },
        {
          id: 'special_requirements',
          type: 'textarea',
          label: 'Special Requirements or Access Needs',
          required: false,
          placeholder: 'Please let us know about any SEND requirements, access needs, or other special considerations.',
        },
        {
          id: 'how_heard',
          type: 'select',
          label: 'How did you hear about us?',
          required: false,
          options: ['Website', 'Word of Mouth', 'Social Media', 'Previous Booking', 'Email', 'Other'],
        },
      ]),
    },
  })

  // Create workshops
  await prisma.workshop.upsert({
    where: { slug: 'coding-adventures' },
    update: {},
    create: {
      title: 'Coding Adventures',
      slug: 'coding-adventures',
      description: 'An interactive workshop introducing primary school pupils to the fundamentals of coding through fun, hands-on activities using Scratch and micro:bits.',
      category: 'workshop',
      duration: 90,
      maxParticipants: 30,
      minParticipants: 15,
      price: 250,
      ageRange: 'KS2',
      requirements: 'ICT suite or classroom with laptops/tablets. Wi-Fi required.',
      trainerId: trainer1.id,
      regionId: regions[0].id,
      bookingFormId: defaultForm.id,
    },
  })

  await prisma.workshop.upsert({
    where: { slug: 'anti-bullying-assembly' },
    update: {},
    create: {
      title: 'Anti-Bullying Assembly',
      slug: 'anti-bullying-assembly',
      description: 'A powerful whole-school assembly using drama and storytelling to tackle bullying. Suitable for Anti-Bullying Week or any time of year.',
      category: 'assembly',
      duration: 45,
      maxParticipants: 300,
      price: 350,
      ageRange: 'All',
      requirements: 'School hall with stage area. Microphone if available.',
      trainerId: trainer2.id,
      regionId: regions[0].id,
      bookingFormId: defaultForm.id,
    },
  })

  await prisma.workshop.upsert({
    where: { slug: 'mindfulness-for-kids' },
    update: {},
    create: {
      title: 'Mindfulness & Wellbeing Workshop',
      slug: 'mindfulness-for-kids',
      description: 'A calming, interactive session teaching children practical mindfulness techniques they can use in school and at home.',
      category: 'workshop',
      duration: 60,
      maxParticipants: 30,
      minParticipants: 10,
      price: 200,
      ageRange: 'KS1',
      requirements: 'Quiet classroom with floor space for seated activities.',
      trainerId: trainer2.id,
      regionId: regions[1].id,
      bookingFormId: defaultForm.id,
    },
  })

  await prisma.workshop.upsert({
    where: { slug: 'robotics-challenge' },
    update: {},
    create: {
      title: 'Robotics Challenge Day',
      slug: 'robotics-challenge',
      description: 'A full-day STEM event where pupils design, build, and program robots to complete challenges. All equipment provided.',
      category: 'event',
      duration: 300,
      maxParticipants: 30,
      minParticipants: 15,
      price: 500,
      ageRange: 'KS3',
      requirements: 'Large classroom or hall with power sockets. Tables for group work.',
      trainerId: trainer1.id,
      regionId: regions[2].id,
      bookingFormId: defaultForm.id,
    },
  })

  // Create default settings
  const defaultSettings = [
    { key: 'site_name', value: 'School Workshop Bookings' },
    { key: 'site_tagline', value: 'Inspiring workshops for schools across the UK' },
    { key: 'contact_email', value: 'bookings@schoolbookings.com' },
    { key: 'contact_phone', value: '0800 123 4567' },
    { key: 'booking_confirmation_text', value: 'Thank you for your booking request. We will confirm your booking within 2 working days.' },
    { key: 'terms_and_conditions', value: 'Cancellations must be made at least 14 days before the booking date for a full refund.' },
  ]

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    })
  }

  console.log('Seed data created successfully')
  console.log('Admin login: admin@schoolbookings.com / admin123')
  console.log('Trainer login: sarah@schoolbookings.com / trainer123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
