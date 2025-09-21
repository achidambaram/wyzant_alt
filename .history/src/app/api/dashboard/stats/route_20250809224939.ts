import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const userRole = session.user.role

    let stats = {
      totalSessions: 0,
      totalHours: 0,
      averageRating: 0,
      upcomingSessions: 0,
      unreadMessages: 0
    }

    if (userRole === 'TUTOR') {
      // Get tutor stats
      const tutorProfile = await prisma.tutorProfile.findUnique({
        where: { userId },
        select: {
          totalSessions: true,
          totalHours: true,
          averageRating: true
        }
      })

      if (tutorProfile) {
        stats.totalSessions = tutorProfile.totalSessions
        stats.totalHours = tutorProfile.totalHours
        stats.averageRating = tutorProfile.averageRating
      }

      // Get upcoming sessions for tutor
      const upcomingSessions = await prisma.session.count({
        where: {
          tutorId: userId,
          status: 'SCHEDULED',
          startTime: {
            gte: new Date()
          }
        }
      })
      stats.upcomingSessions = upcomingSessions

    } else {
      // Get student stats
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId },
        select: {
          totalSessions: true,
          totalHours: true
        }
      })

      if (studentProfile) {
        stats.totalSessions = studentProfile.totalSessions
        stats.totalHours = studentProfile.totalHours
      }

      // Get upcoming sessions for student
      const upcomingSessions = await prisma.session.count({
        where: {
          studentId: userId,
          status: 'SCHEDULED',
          startTime: {
            gte: new Date()
          }
        }
      })
      stats.upcomingSessions = upcomingSessions
    }

    // Get unread messages for both roles
    const unreadMessages = await prisma.message.count({
      where: {
        recipientId: userId,
        isRead: false
      }
    })
    stats.unreadMessages = unreadMessages

    return NextResponse.json(stats)

  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
} 