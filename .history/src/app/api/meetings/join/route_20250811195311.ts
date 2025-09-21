import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const joinMeetingSchema = z.object({
  roomId: z.string().min(1, 'Room ID is required'),
  invitationToken: z.string().optional(), // Optional for now, can be made required later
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
    const validatedData = joinMeetingSchema.parse(body)

    // Find the meeting by room ID
    const meeting = await prisma.meeting.findUnique({
      where: { roomId: validatedData.roomId },
      include: {
        session: {
          include: {
            student: { select: { id: true, name: true, email: true, role: true } },
            tutor: { select: { id: true, name: true, email: true, role: true } },
          }
        }
      }
    })

    if (!meeting) {
      return NextResponse.json(
        { error: 'Meeting not found' },
        { status: 404 }
      )
    }

    // Check if meeting is active
    if (meeting.status === 'COMPLETED' || meeting.status === 'CANCELLED') {
      return NextResponse.json(
        { error: 'Meeting is no longer active' },
        { status: 400 }
      )
    }

    // Verify user is a participant
    const isStudent = meeting.studentId === userId
    const isTutor = meeting.tutorId === userId

    if (!isStudent && !isTutor) {
      return NextResponse.json(
        { error: 'You are not authorized to join this meeting' },
        { status: 403 }
      )
    }

    // Validate invitation token if provided
    if (validatedData.invitationToken && meeting.invitationToken) {
      if (validatedData.invitationToken !== meeting.invitationToken) {
        return NextResponse.json(
          { error: 'Invalid invitation token' },
          { status: 403 }
        )
      }
    }

    // Update meeting status to IN_PROGRESS if it was SCHEDULED
    if (meeting.status === 'SCHEDULED') {
      await prisma.meeting.update({
        where: { id: meeting.id },
        data: { status: 'IN_PROGRESS' }
      })
    }

    // Determine user role in this meeting
    const userRole = isStudent ? 'STUDENT' : 'TUTOR'
    const otherParticipant = isStudent ? meeting.session.tutor : meeting.session.student

    return NextResponse.json({
      success: true,
      meeting: {
        id: meeting.id,
        roomId: meeting.roomId,
        subject: meeting.subject,
        description: meeting.description,
        status: meeting.status,
        scheduledStart: meeting.scheduledStart,
        scheduledEnd: meeting.scheduledEnd,
        userRole,
        participants: {
          student: meeting.session.student,
          tutor: meeting.session.tutor,
        },
        otherParticipant,
        session: {
          id: meeting.session.id,
          subject: meeting.session.subject,
          duration: meeting.session.duration,
        }
      }
    })

  } catch (error) {
    console.error('Error joining meeting:', error)
    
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