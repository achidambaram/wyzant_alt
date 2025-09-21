import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create a student user
  const studentPassword = await hash('password123', 12)
  const student = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      email: 'student@example.com',
      name: 'Alice Johnson',
      password: studentPassword,
      role: 'STUDENT',
      studentProfile: {
        create: {
          subjects: ['Mathematics', 'Physics'],
          skillLevel: 'INTERMEDIATE',
          learningGoals: 'Improve calculus and physics problem-solving skills',
          preferredSchedule: 'Weekdays 6-8 PM',
        }
      }
    }
  })

  // Create a tutor user
  const tutorPassword = await hash('password123', 12)
  const tutor = await prisma.user.upsert({
    where: { email: 'tutor@example.com' },
    update: {},
    create: {
      email: 'tutor@example.com',
      name: 'Dr. Michael Chen',
      password: tutorPassword,
      role: 'TUTOR',
      tutorProfile: {
        create: {
          bio: 'Experienced STEM tutor with PhD in Mathematics. Specializing in calculus, physics, and advanced mathematics.',
          hourlyRate: 75.0,
          subjects: ['Mathematics', 'Physics', 'Calculus', 'Linear Algebra'],
          education: 'PhD in Mathematics',
          institution: 'Stanford University',
          experience: '10+ years of tutoring experience',
          availability: 'Weekdays 5-9 PM, Weekends 10 AM-6 PM',
          isVerified: true,
          applicationStatus: 'APPROVED',
        }
      }
    }
  })

  // Create a tutoring session
  const session = await prisma.session.upsert({
    where: { id: 'sample-session-1' },
    update: {},
    create: {
      id: 'sample-session-1',
      subject: 'Calculus',
      description: 'Advanced calculus tutoring session focusing on derivatives and integrals',
      duration: 60,
      startTime: new Date('2024-01-20T18:00:00Z'),
      endTime: new Date('2024-01-20T19:00:00Z'),
      status: 'SCHEDULED',
      hourlyRate: 75.0,
      totalAmount: 75.0,
      matchScore: 0.95,
      matchFactors: ['Subject Match', 'Schedule Compatibility', 'High Rating'],
      studentId: student.id,
      tutorId: tutor.id,
    }
  })

  // Create another session
  const session2 = await prisma.session.upsert({
    where: { id: 'sample-session-2' },
    update: {},
    create: {
      id: 'sample-session-2',
      subject: 'Physics',
      description: 'Physics problem-solving session covering mechanics and thermodynamics',
      duration: 90,
      startTime: new Date('2024-01-22T19:00:00Z'),
      endTime: new Date('2024-01-22T20:30:00Z'),
      status: 'SCHEDULED',
      hourlyRate: 75.0,
      totalAmount: 112.5,
      matchScore: 0.88,
      matchFactors: ['Subject Match', 'Skill Level Alignment'],
      studentId: student.id,
      tutorId: tutor.id,
    }
  })

  console.log('✅ Database seeded successfully!')
  console.log(`👤 Student: ${student.name} (${student.email})`)
  console.log(`👨‍🏫 Tutor: ${tutor.name} (${tutor.email})`)
  console.log(`📚 Sessions created: ${session.subject}, ${session2.subject}`)
  console.log('🔑 Both users have password: password123')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 