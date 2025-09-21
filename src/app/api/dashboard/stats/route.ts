import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    // For now, return aggregate stats since authentication isn't fully set up
    // In production, this would filter by the authenticated user's ID
    
    // Get total counts from database
    const [totalUsers, totalTutors, totalStudents, totalSessions, totalMessages] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'TUTOR' } }),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.session.count(),
      prisma.message.count({ where: { isRead: false } })
    ])

    // Get some sample stats for demonstration
    const stats = {
      totalSessions: totalSessions,
      totalHours: totalSessions * 1.5, // Estimate average session length
      averageRating: 4.8, // This would be calculated from reviews in production
      upcomingSessions: 0, // Would count scheduled sessions in production
      unreadMessages: totalMessages,
      // Additional stats
      totalTutors: totalTutors,
      totalStudents: totalStudents,
      totalUsers: totalUsers
    }

    return NextResponse.json(stats)

  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
} 