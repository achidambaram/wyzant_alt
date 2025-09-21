import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // For now, return mock data since authentication isn't fully set up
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
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
} 