import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }

    // For now, return mock data
    // In production, this would query the database for real stats
    const mockStats = {
      totalSessions: 12,
      totalHours: 24.5,
      averageRating: 4.8,
      upcomingSessions: 2,
      unreadMessages: 3
    }

    return NextResponse.json(mockStats)
    
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
} 