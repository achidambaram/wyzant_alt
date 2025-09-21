import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // In a real app, this would fetch meetings from the database
    // For now, return mock data
    const meetings = [
      {
        id: 'ABC123',
        subject: 'Math Tutoring Session',
        startTime: new Date().toISOString(),
        duration: 60,
        participants: ['student@example.com', 'tutor@example.com'],
        status: 'scheduled'
      }
    ]

    return NextResponse.json({ meetings })
  } catch (error) {
    console.error('Error fetching meetings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { subject, duration, startTime } = body

    if (!subject || !duration) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Generate a unique meeting ID
    const meetingId = Math.random().toString(36).substring(2, 8).toUpperCase()
    
    // In a real app, this would save to the database
    const meeting = {
      id: meetingId,
      subject,
      duration,
      startTime: startTime || new Date().toISOString(),
      participants: [session.user?.email],
      status: 'scheduled',
      createdAt: new Date().toISOString()
    }

    return NextResponse.json({ meeting }, { status: 201 })
  } catch (error) {
    console.error('Error creating meeting:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
} 