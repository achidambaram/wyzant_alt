'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { StarIcon, ClockIcon, AcademicCapIcon } from '@heroicons/react/24/outline'

interface MatchResult {
  tutorId: string
  score: number
  factors: string[]
  breakdown: {
    subjectMatch: number
    skillLevelMatch: number
    scheduleMatch: number
    learningStyleMatch: number
    locationMatch: number
    priceMatch: number
  }
  tutor: {
    id: string
    name: string
    email: string
    bio: string
    subjects: string[]
    hourlyRate: number
    averageRating: number
    totalSessions: number
    education: string
    experience: string
    availability: string
  }
}

export default function TestMatchingPage() {
  const { data: session, status } = useSession()
  const [matches, setMatches] = useState<MatchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const testMatching = async () => {
    if (!session) return
    
    setIsLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/matching/find-tutors?limit=5')
      if (!response.ok) {
        throw new Error('Failed to fetch matches')
      }
      
      const data = await response.json()
      setMatches(data.matches || [])
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p>Please sign in to test the matching algorithm.</p>
        </div>
      </div>
    )
  }

  if ((session.user as any)?.role !== 'STUDENT') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p>Only students can test the matching algorithm.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            AI Matching Algorithm Test
          </h1>
          <p className="text-lg text-gray-600">
            Test the intelligent tutor matching system
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-soft p-8 mb-8">
          <div className="text-center">
            <button
              onClick={testMatching}
              disabled={isLoading}
              className="btn-primary text-lg px-8 py-3 disabled:opacity-50"
            >
              {isLoading ? 'Finding Matches...' : 'Find Compatible Tutors'}
            </button>
            
            {error && (
              <p className="text-red-600 mt-4">{error}</p>
            )}
          </div>
        </div>

        {matches.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Found {matches.length} Compatible Tutors
            </h2>
            
            {matches.map((match, index) => (
              <div key={match.tutorId} className="bg-white rounded-xl shadow-soft p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {match.tutor.name}
                    </h3>
                    <p className="text-gray-600">{match.tutor.email}</p>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary-600">
                      {Math.round(match.score * 100)}%
                    </div>
                    <div className="text-sm text-gray-500">Match Score</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Match Factors</h4>
                    <div className="space-y-1">
                      {match.factors.map((factor, idx) => (
                        <div key={idx} className="flex items-center text-sm text-gray-600">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          {factor}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Detailed Breakdown</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Subject Match:</span>
                        <span className="font-medium">{Math.round(match.breakdown.subjectMatch * 100)}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Skill Level:</span>
                        <span className="font-medium">{Math.round(match.breakdown.skillLevelMatch * 100)}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Schedule:</span>
                        <span className="font-medium">{Math.round(match.breakdown.scheduleMatch * 100)}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Learning Style:</span>
                        <span className="font-medium">{Math.round(match.breakdown.learningStyleMatch * 100)}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center">
                      <AcademicCapIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-600">Subjects: {match.tutor.subjects.join(', ')}</span>
                    </div>
                    <div className="flex items-center">
                      <StarIcon className="h-4 w-4 text-yellow-500 mr-2" />
                      <span className="text-gray-600">{match.tutor.averageRating} ({match.tutor.totalSessions} sessions)</span>
                    </div>
                    <div className="flex items-center">
                      <ClockIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-600">${match.tutor.hourlyRate}/hr</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
} 