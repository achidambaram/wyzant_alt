import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'
import { z } from 'zod'

// Validation schema
const signupSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['STUDENT', 'TUTOR'])
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = signupSchema.parse(body)
    
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email }
    })
    
    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 400 }
      )
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12)
    
    // Create user
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        name: `${validatedData.firstName} ${validatedData.lastName}`,
        password: hashedPassword,
        role: validatedData.role,
        emailVerified: new Date(), // Auto-verify for now
      }
    })
    
    // Create profile based on role
    if (validatedData.role === 'STUTOR') {
      await prisma.tutorProfile.create({
        data: {
          userId: user.id,
          bio: '',
          hourlyRate: 0,
          subjects: [],
          education: '',
          institution: '',
          experience: '',
          availability: '',
        }
      })
    } else {
      await prisma.studentProfile.create({
        data: {
          userId: user.id,
          subjects: [],
          skillLevel: 'BEGINNER',
          learningGoals: '',
          preferredSchedule: '',
        }
      })
    }
    
    // Return success (don't return password)
    const { password, ...userWithoutPassword } = user
    
    return NextResponse.json(
      { 
        message: 'User created successfully',
        user: userWithoutPassword
      },
      { status: 201 }
    )
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: 'Validation error', errors: error.errors },
        { status: 400 }
      )
    }
    
    console.error('Signup error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
} 