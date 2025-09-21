import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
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

    // Get user's sessions based on their role
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    let sessions
    if (user.role === 'STUDENT') {
      // Get sessions where user is the student
      sessions = await prisma.session.findMany({
        where: { 
          studentId: userId,
          status: { in: ['SCHEDULED', 'IN_PROGRESS'] }
        },
        include: {
          tutor: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              tutorProfile: {
                select: {
                  subjects: true,
                  hourlyRate: true,
                  averageRating: true,
                }
              }
            }
          },
          meetings: {
            select: {
              id: true,
              roomId: true,
              status: true,
              scheduledStart: true,
            }
          }
        },
        orderBy: { startTime: 'asc' }
      })
    } else if (user.role === 'TUTOR') {
      // Get sessions where user is the tutor
      sessions = await prisma.session.findMany({
        where: { 
          tutorId: userId,
          status: { in: ['SCHEDULED', 'IN_PROGRESS'] }
        },
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              studentProfile: {
                select: {
                  subjects: true,
                  skillLevel: true,
                }
              }
            }
          },
          meetings: {
            select: {
              id: true,
              roomId: true,
              status: true,
              scheduledStart: true,
            }
          }
        },
        orderBy: { startTime: 'asc' }
      })
    } else {
      return NextResponse.json(
        { error: 'Invalid user role' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      sessions: sessions.map((session: any) => ({
        id: session.id,
        subject: session.subject,
        description: session.description,
        startTime: session.startTime,
        endTime: session.endTime,
        duration: session.duration,
        status: session.status,
        hourlyRate: session.hourlyRate,
        totalAmount: session.totalAmount,
        matchScore: session.matchScore,
        participant: user.role === 'STUDENT' ? session.tutor : session.student,
        existingMeetings: session.meetings,
      }))
    })

  } catch (error) {
    console.error('Error fetching sessions:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 