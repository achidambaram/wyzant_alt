'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { 
  VideoCameraIcon, 
  UserGroupIcon, 
  CalendarIcon,
  ClockIcon,
  AcademicCapIcon,
  UserIcon
} from '@heroicons/react/24/outline'

interface Session {
  id: string
  subject: string
  description?: string
  startTime: string
  endTime: string
  duration: number
  status: string
  hourlyRate: number
  totalAmount: number
  matchScore?: number
  participant: {
    id: string
    name: string
    email: string
    image?: string
    tutorProfile?: {
      subjects: string[]
      hourlyRate: number
      averageRating: number
    }
    studentProfile?: {
      subjects: string[]
      skillLevel: string
    }
  }
  existingMeetings: Array<{
    id: string
    roomId: string
    status: string
    scheduledStart: string
  }>
}

export default function MeetingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [sessions, setSessions] = useState<Session[]>([])
  const [selectedSession, setSelectedSession] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch user's sessions
  useEffect(() => {
    if (session?.user) {
      // For now, use mock data since database is not configured
      setSessions([
        {
          id: 'mock-session-1',
          subject: 'Mathematics',
          description: 'Advanced calculus and linear algebra',
          startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
          endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(), // Tomorrow + 1 hour
          duration: 60,
          status: 'SCHEDULED',
          hourlyRate: 45,
          totalAmount: 45,
          matchScore: 0.92,
          participant: {
            id: 'mock-tutor-1',
            name: 'Dr. Sarah Johnson',
            email: 'sarah.johnson@university.edu',
            image: '/api/placeholder/40/40',
            tutorProfile: {
              subjects: ['Mathematics', 'Physics'],
              hourlyRate: 45,
              averageRating: 4.8
            }
          },
          existingMeetings: []
        },
        {
          id: 'mock-session-2',
          subject: 'Physics',
          description: 'Quantum mechanics fundamentals',
          startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // Day after tomorrow
          endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000).toISOString(), // Day after tomorrow + 1.5 hours
          duration: 90,
          status: 'SCHEDULED',
          hourlyRate: 50,
          totalAmount: 75,
          matchScore: 0.88,
          participant: {
            id: 'mock-tutor-2',
            name: 'Prof. Michael Chen',
            email: 'michael.chen@physics.edu',
            image: '/api/placeholder/40/40',
            tutorProfile: {
              subjects: ['Physics', 'Mathematics'],
              hourlyRate: 50,
              averageRating: 4.9
            }
          },
          existingMeetings: [
            {
              id: 'mock-meeting-1',
              roomId: 'physics-123',
              status: 'IN_PROGRESS',
              scheduledStart: new Date().toISOString()
            }
          ]
        }
      ])
    }
  }, [session])

  // Check for error in URL params
  useEffect(() => {
    const errorParam = searchParams.get('error')
    if (errorParam) {
      setError(decodeURIComponent(errorParam))
    }
  }, [searchParams])



  const createMeeting = async () => {
    if (!selectedSession) {
      setError('Please select a session')
      return
    }

    try {
      setIsLoading(true)
      setError('')

      const selectedSessionData = sessions.find(s => s.id === selectedSession)
      if (!selectedSessionData) {
        setError('Session not found')
        return
      }

      // For now, create a mock meeting room ID
      const mockRoomId = `mock-room-${Date.now()}`
      router.push(`/meeting/${mockRoomId}`)
    } catch (err: any) {
      setError(err.message || 'Failed to create meeting')
    } finally {
      setIsLoading(false)
    }
  }

  const joinExistingMeeting = (roomId: string) => {
    router.push(`/meeting/${roomId}`)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to access meetings</h1>
          <p className="text-gray-600">You need to be authenticated to create or join meetings.</p>
        </div>
      </div>
    )
  }

  const userRole = (session.user as any).role || 'STUDENT'
  const isStudent = userRole === 'STUDENT'
  const isTutor = userRole === 'TUTOR'

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto py-12 px-4">
        <div className="text-center mb-12">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <VideoCameraIcon className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Video Meetings</h1>
          <p className="text-xl text-gray-600">
            Connect with your {isStudent ? 'tutor' : 'student'} in real-time
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Create Meeting */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <UserGroupIcon className="h-6 w-6 text-green-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900">Create Meeting</h2>
              <p className="text-gray-600">Start a new video session</p>
            </div>

            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading sessions...</p>
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-8">
                <AcademicCapIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions available</h3>
                <p className="text-gray-600">
                  {isStudent 
                    ? "You don't have any scheduled tutoring sessions yet."
                    : "You don't have any scheduled student sessions yet."
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Session
                  </label>
                  <select
                    value={selectedSession}
                    onChange={(e) => setSelectedSession(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Choose a session...</option>
                    {sessions.map((session) => (
                      <option key={session.id} value={session.id}>
                        {session.subject} - {new Date(session.startTime).toLocaleDateString()}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedSession && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Session Details</h4>
                    {(() => {
                      const selected = sessions.find(s => s.id === selectedSession)
                      if (!selected) return null
                      
                      return (
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4" />
                            <span>{new Date(selected.startTime).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <ClockIcon className="h-4 w-4" />
                            <span>{selected.duration} minutes</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <UserIcon className="h-4 w-4" />
                            <span>with {selected.participant.name}</span>
                          </div>
                          {selected.matchScore && (
                            <div className="text-blue-600">
                              Match Score: {Math.round(selected.matchScore * 100)}%
                            </div>
                          )}
                        </div>
                      )
                    })()}
                  </div>
                )}

                <button
                  onClick={createMeeting}
                  disabled={!selectedSession || isLoading}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  {isLoading ? 'Creating...' : 'Create Meeting'}
                </button>
              </div>
            )}
          </div>

          {/* Join Existing Meeting */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                <VideoCameraIcon className="h-6 w-6 text-purple-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900">Join Meeting</h2>
              <p className="text-gray-600">Enter a meeting room ID</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Room ID
                </label>
                <input
                  type="text"
                  placeholder="e.g., ABC123"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const roomId = (e.target as HTMLInputElement).value.trim()
                      if (roomId) {
                        joinExistingMeeting(roomId)
                      }
                    }
                  }}
                />
              </div>

              <button
                onClick={() => {
                  const input = document.querySelector('input[placeholder="e.g., ABC123"]') as HTMLInputElement
                  const roomId = input.value.trim()
                  if (roomId) {
                    joinExistingMeeting(roomId)
                  }
                }}
                className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                Join Meeting
              </button>
            </div>

            {/* Existing Meetings from Sessions */}
            {sessions.some(s => s.existingMeetings.length > 0) && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Active Meetings</h3>
                <div className="space-y-2">
                  {sessions.map((session) => 
                    session.existingMeetings.map((meeting) => (
                      <div key={meeting.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{session.subject}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(meeting.scheduledStart).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          onClick={() => joinExistingMeeting(meeting.roomId)}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                        >
                          Join
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 