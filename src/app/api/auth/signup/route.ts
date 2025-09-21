import { NextRequest, NextResponse } from 'next/server'
import { hash } from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['STUDENT', 'TUTOR']).default('STUDENT'),
  phone: z.string().optional(),
  subjects: z.array(z.string()).optional(),
  education: z.string().optional(),
  institution: z.string().optional(),
  experience: z.string().optional(),
  bio: z.string().optional(),
  hourlyRate: z.number().optional(),
  availability: z.string().optional(),
  timezone: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = signupSchema.parse(body)

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await hash(validatedData.password, 12)

    // Create user
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword, // Add the hashed password
        phone: validatedData.phone,
        timezone: validatedData.timezone,
        role: validatedData.role,
        studentProfile: validatedData.role === 'STUDENT' ? {
          create: {
            subjects: validatedData.subjects || [],
            skillLevel: 'BEGINNER',
            learningGoals: '',
            preferredSchedule: validatedData.availability || '',
          }
        } : undefined,
        tutorProfile: validatedData.role === 'TUTOR' ? {
          create: {
            bio: validatedData.bio || '',
            hourlyRate: validatedData.hourlyRate || 50,
            subjects: validatedData.subjects || [],
            education: validatedData.education || '',
            institution: validatedData.institution || '',
            experience: validatedData.experience || '',
            availability: validatedData.availability || '',
            applicationStatus: 'PENDING',
          }
        } : undefined,
      },
      include: {
        studentProfile: true,
        tutorProfile: true,
      }
    })

    // Remove password from response
    const { password, ...userWithoutPassword } = user

    return NextResponse.json({
      message: 'User created successfully',
      user: userWithoutPassword
    }, { status: 201 })

  } catch (error) {
    console.error('Signup error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 