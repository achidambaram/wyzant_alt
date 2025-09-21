import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import crypto from 'crypto'

const createMeetingSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  subject: z.string().min(1, 'Subject is required'),
  description: z.string().optional(),
  scheduledStart: z.string().datetime('Invalid start time'),
  scheduledEnd: z.string().datetime('Invalid end time'),
})

export async function POST(request: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId = (session.user as any).id
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID not found' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createMeetingSchema.parse(body)

    // Verify the session exists and user is a participant
    const sessionData = await prisma.session.findUnique({
      where: { id: validatedData.sessionId },
      include: {
        student: true,
        tutor: true,
      }
    })

    if (!sessionData) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    // Check if user is either the student or tutor in this session
    const isStudent = sessionData.studentId === userId
    const isTutor = sessionData.tutorId === userId

    if (!isStudent && !isTutor) {
      return NextResponse.json(
        { error: 'You are not authorized to create meetings for this session' },
        { status: 403 }
      )
    }

    // Generate unique room ID and invitation token
    const roomId = crypto.randomBytes(4).toString('hex').toUpperCase()
    const invitationToken = crypto.randomBytes(32).toString('hex')

    // Create the meeting
    const meeting = await prisma.meeting.create({
      data: {
        roomId,
        subject: validatedData.subject,
        description: validatedData.description,
        scheduledStart: new Date(validatedData.scheduledStart),
        scheduledEnd: new Date(validatedData.scheduledEnd),
        invitationToken,
        sessionId: validatedData.sessionId,
        studentId: sessionData.studentId,
        tutorId: sessionData.tutorId,
        status: 'SCHEDULED',
      },
      include: {
        session: {
          include: {
            student: { select: { id: true, name: true, email: true } },
            tutor: { select: { id: true, name: true, email: true } },
          }
        }
      }
    })

    // Update session status to IN_PROGRESS if it was SCHEDULED
    if (sessionData.status === 'SCHEDULED') {
      await prisma.session.update({
        where: { id: validatedData.sessionId },
        data: { status: 'IN_PROGRESS' }
      })
    }

    return NextResponse.json({
      success: true,
      meeting: {
        id: meeting.id,
        roomId: meeting.roomId,
        subject: meeting.subject,
        scheduledStart: meeting.scheduledStart,
        scheduledEnd: meeting.scheduledEnd,
        invitationToken: meeting.invitationToken,
        participants: {
          student: meeting.session.student,
          tutor: meeting.session.tutor,
        }
      }
    })

  } catch (error) {
    console.error('Error creating meeting:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 