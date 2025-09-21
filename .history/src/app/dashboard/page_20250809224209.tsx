'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

// Extend the session type to include our custom fields
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role: 'STUDENT' | 'TUTOR' | 'ADMIN'
    }
  }
}
import { 
  AcademicCapIcon,
  ClockIcon,
  StarIcon,
  UserGroupIcon,
  ChartBarIcon,
  CalendarIcon,
  BookOpenIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline'

interface DashboardStats {
  totalSessions: number
  totalHours: number
  averageRating: number
  upcomingSessions: number
  unreadMessages: number
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalSessions: 0,
    totalHours: 0,
    averageRating: 0,
    upcomingSessions: 0,
    unreadMessages: 0
  })

  useEffect(() => {
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    // Fetch dashboard data
    fetchDashboardData()
  }, [status, session, router])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const isTutor = session.user?.role === 'TUTOR'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <AcademicCapIcon className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">EduMatch</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome back, {session.user?.name || 'User'}
              </span>
              <button
                onClick={() => router.push('/auth/signout')}
                className="btn-secondary"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome to your {isTutor ? 'Tutor' : 'Student'} Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            {isTutor 
              ? 'Manage your tutoring sessions and help students succeed'
              : 'Track your progress and schedule your next learning session'
            }
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-8 w-8 text-accent-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Hours</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalHours}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <StarIcon className="h-8 w-8 text-yellow-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold text-gray-900">{stats.averageRating.toFixed(1)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CalendarIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-gray-900">{stats.upcomingSessions}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {isTutor ? (
            <>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <BookOpenIcon className="h-6 w-6 text-primary-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Manage Profile</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Update your subjects, availability, and hourly rate
                </p>
                <button className="btn-primary w-full">Edit Profile</button>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <CalendarIcon className="h-6 w-6 text-accent-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">View Requests</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  See new tutoring requests from students
                </p>
                <button className="btn-primary w-full">View Requests</button>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <ChartBarIcon className="h-6 w-6 text-blue-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Analytics</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Track your earnings and session statistics
                </p>
                <button className="btn-primary w-full">View Analytics</button>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <UserGroupIcon className="h-6 w-6 text-primary-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Find Tutor</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Search for tutors in your subjects
                </p>
                <button 
                  onClick={() => router.push('/search')}
                  className="btn-primary w-full"
                >
                  Search Tutors
                </button>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <CalendarIcon className="h-6 w-6 text-accent-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Schedule Session</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Book your next tutoring session
                </p>
                <button className="btn-primary w-full">Book Session</button>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <ChatBubbleLeftRightIcon className="h-6 w-6 text-blue-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Chat with your tutors
                </p>
                <button className="btn-primary w-full">View Messages</button>
              </div>
            </>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="text-center py-8 text-gray-500">
            <p>No recent activity to show</p>
            <p className="text-sm">Your sessions and interactions will appear here</p>
          </div>
        </div>
      </div>
    </div>
  )
} 