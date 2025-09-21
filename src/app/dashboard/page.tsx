'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { 
  AcademicCapIcon,
  ClockIcon,
  StarIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon,
  ChartBarIcon,
  UserGroupIcon,
  BookOpenIcon,
  ComputerDesktopIcon,
  RectangleGroupIcon
} from '@heroicons/react/24/outline'

interface DashboardStats {
  totalSessions: number
  totalHours: number
  averageRating: number
  upcomingSessions: number
  unreadMessages: number
  totalTutors: number
  totalStudents: number
  totalUsers: number
}

interface Session {
  id: string
  subject: string
  startTime: string
  duration: number
  status: string
  tutorName?: string
  studentName?: string
}

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalSessions: 0,
    totalHours: 0,
    averageRating: 0,
    upcomingSessions: 0,
    unreadMessages: 0,
    totalTutors: 0,
    totalStudents: 0,
    totalUsers: 0
  })
  const [recentSessions, setRecentSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardData()
    
    // Show success message if redirected from signup
    const message = searchParams.get('message')
    if (message === 'account-created') {
      // You could show a toast notification here
      console.log('Account created successfully!')
    }
  }, [searchParams])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch dashboard stats
      const statsResponse = await fetch('/api/dashboard/stats')
      if (!statsResponse.ok) {
        throw new Error('Failed to fetch dashboard stats')
      }
      const statsData = await statsResponse.json()
      setStats(statsData)

      // For now, we'll use mock data for recent sessions
      // In a real app, you'd fetch this from an API
      setRecentSessions([
        {
          id: '1',
          subject: 'Mathematics',
          startTime: '2024-01-15T18:00:00Z',
          duration: 60,
          status: 'COMPLETED',
          tutorName: 'Dr. Sarah Chen'
        },
        {
          id: '2',
          subject: 'Physics',
          startTime: '2024-01-20T19:00:00Z',
          duration: 90,
          status: 'SCHEDULED',
          tutorName: 'Prof. Michael Rodriguez'
        }
      ])

    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError('Failed to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Add click handlers for Quick Actions
  const handleBookNewSession = () => {
    router.push('/search')
  }

  const handleFindTutors = () => {
    router.push('/search')
  }

  const handleViewSchedule = () => {
    // For now, redirect to search page since we don't have a dedicated schedule page
    router.push('/search')
  }

  const handleViewProgress = () => {
    router.push('/search')
  }

  const handleSendMessage = () => {
    router.push('/search')
  }

  const handleScreenShare = () => {
    // For now, redirect to meeting page since we don't have a dedicated screensharing page
    router.push('/meeting')
  }

  const handleWhiteboard = () => {
    // For now, redirect to meeting page since we don't have a dedicated whiteboard page
    router.push('/meeting')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your learning journey.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <BookOpenIcon className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <ClockIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Hours</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalHours}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <StarIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold text-gray-900">{stats.averageRating.toFixed(1)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <CalendarIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-gray-900">{stats.upcomingSessions}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <AcademicCapIcon className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Tutors</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalTutors}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                <BookOpenIcon className="h-6 w-6 text-teal-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Students</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Sessions */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Recent Sessions</h2>
              </div>
              <div className="p-6">
                {recentSessions.length > 0 ? (
                  <div className="space-y-4">
                    {recentSessions.map(session => (
                      <div key={session.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                            <AcademicCapIcon className="h-5 w-5 text-primary-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{session.subject}</h3>
                            <p className="text-sm text-gray-600">
                              {session.tutorName} • {formatDate(session.startTime)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                            {session.status}
                          </span>
                          <span className="text-sm text-gray-600">{session.duration} min</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpenIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions yet</h3>
                    <p className="text-gray-600">Book your first tutoring session to get started!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions & Messages */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="flex space-x-3 overflow-x-auto pb-2">
                <button
                  onClick={handleBookNewSession}
                  className="btn-primary text-sm py-2 px-3 whitespace-nowrap"
                >
                  <BookOpenIcon className="h-4 w-4 inline mr-1" />
                  Book Session
                </button>
                <button
                  onClick={handleFindTutors}
                  className="btn-secondary text-sm py-2 px-3 whitespace-nowrap"
                >
                  <UserGroupIcon className="h-4 w-4 inline mr-1" />
                  Find Tutors
                </button>
                <button
                  onClick={handleViewSchedule}
                  className="btn-secondary text-sm py-2 px-3 whitespace-nowrap"
                >
                  <CalendarIcon className="h-4 w-4 inline mr-1" />
                  Schedule
                </button>
                <button
                  onClick={handleViewProgress}
                  className="btn-secondary text-sm py-2 px-3 whitespace-nowrap"
                >
                  <ChartBarIcon className="h-4 w-4 inline mr-1" />
                  Progress
                </button>
                <button
                  onClick={handleSendMessage}
                  className="btn-secondary text-sm py-2 px-3 whitespace-nowrap"
                >
                  <ChatBubbleLeftRightIcon className="h-4 w-4 inline mr-1" />
                  Messages
                </button>
                <button
                  onClick={handleScreenShare}
                  className="btn-secondary text-sm py-2 px-3 whitespace-nowrap"
                >
                  <ComputerDesktopIcon className="h-4 w-4 inline mr-1" />
                  Share Screen
                </button>
              </div>

              {/* Whiteboard Feature */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Collaboration Tools</h4>
                <button
                  onClick={handleWhiteboard}
                  className="btn-primary text-sm py-2 px-3"
                >
                  <RectangleGroupIcon className="h-4 w-4 inline mr-1" />
                  Open Whiteboard
                </button>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Collaborative drawing and annotation tools
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
                <span className="text-sm text-gray-500">{stats.unreadMessages} unread</span>
              </div>
              {stats.unreadMessages > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-900">New message from tutor</p>
                      <p className="text-xs text-blue-700">Click to view</p>
                    </div>
                  </div>
                </div>
                             ) : (
                 <div className="text-center py-4">
                   <ChatBubbleLeftRightIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                   <p className="text-sm text-gray-600">No new messages</p>
                   <button 
                     onClick={() => router.push('/search')}
                     className="text-sm text-primary-600 hover:text-primary-500 font-medium mt-2"
                   >
                     Send a message
                   </button>
                 </div>
               )}
            </div>

            {/* Progress */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Learning Progress</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>This Month</span>
                    <span>{stats.totalHours}h / 20h goal</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((stats.totalHours / 20) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-center">
                  <button 
                    onClick={() => router.push('/search')}
                    className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                  >
                    View detailed progress
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 