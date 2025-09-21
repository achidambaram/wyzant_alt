'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  MagnifyingGlassIcon, 
  FunnelIcon,
  StarIcon,
  MapPinIcon,
  ClockIcon,
  AcademicCapIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline'

interface Tutor {
  id: string
  name: string
  subjects: string[]
  rating: number
  reviews: number
  hourlyRate: number
  location: string
  availability: string
  education: string
  experience: string
  bio: string
  totalSessions: number
  totalHours: number
  isVerified: boolean
}

const subjects = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 
  'Computer Science', 'Engineering', 'Statistics', 'Economics'
]

const locations = [
  'San Francisco, CA', 'Austin, TX', 'Boston, MA', 'Seattle, WA',
  'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Remote'
]

export default function SearchPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('')
  const [priceRange, setPriceRange] = useState([0, 200])
  const [showFilters, setShowFilters] = useState(false)
  const [tutors, setTutors] = useState<Tutor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchTutors()
  }, [searchTerm, selectedSubject, selectedLocation, priceRange])

  const fetchTutors = async () => {
    try {
      setLoading(true)
      setError('')
      
      const params = new URLSearchParams({
        search: searchTerm,
        subject: selectedSubject,
        location: selectedLocation,
        minPrice: priceRange[0].toString(),
        maxPrice: priceRange[1].toString(),
        limit: '50'
      })

      const response = await fetch(`/api/matching/find-tutors?${params}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch tutors')
      }

      const data = await response.json()
      setTutors(data.tutors || [])
    } catch (err) {
      console.error('Error fetching tutors:', err)
      setError('Failed to load tutors. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const filteredTutors = tutors.filter(tutor => {
    const matchesSearch = tutor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tutor.subjects.some(subject => subject.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesSubject = !selectedSubject || tutor.subjects.includes(selectedSubject)
    const matchesLocation = !selectedLocation || tutor.location === selectedLocation
    const matchesPrice = tutor.hourlyRate >= priceRange[0] && tutor.hourlyRate <= priceRange[1]
    
    return matchesSearch && matchesSubject && matchesLocation && matchesPrice
  })

  const handleBookSession = (tutor: Tutor) => {
    // Generate a unique room ID for the session
    const roomId = `session-${tutor.id}-${Date.now()}`
    
    // For now, redirect to the meeting room
    // In a real app, you'd want to create a booking first
    router.push(`/meeting/${roomId}`)
  }

  const handleViewProfile = (tutor: Tutor) => {
    // For now, show an alert. In a real app, you'd navigate to a profile page
    alert(`Viewing profile for ${tutor.name}`)
  }

  const handleMessage = (tutor: Tutor) => {
    // For now, show an alert. In a real app, you'd open a messaging interface
    alert(`Messaging ${tutor.name}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tutors...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Perfect Tutor</h1>
          <p className="text-gray-600">Search from our curated list of qualified STEM educators</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden p-2 text-gray-500 hover:text-gray-700"
                >
                  <FunnelIcon className="h-5 w-5" />
                </button>
              </div>
              
              <div className={`lg:block ${showFilters ? 'block' : 'hidden'}`}>
                {/* Search */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search
                  </label>
                  <div className="relative">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Name, subject, or topic..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                {/* Subject Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="input-field"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>

                {/* Location Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="input-field"
                  >
                    <option value="">All Locations</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hourly Rate: ${priceRange[0]} - ${priceRange[1]}
                  </label>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>$0</span>
                      <span>$200+</span>
                    </div>
                  </div>
                </div>

                {/* Clear Filters */}
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedSubject('')
                    setSelectedLocation('')
                    setPriceRange([0, 200])
                  }}
                  className="w-full btn-secondary"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="mb-6">
              <p className="text-gray-600">
                Showing {filteredTutors.length} of {tutors.length} tutors
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            <div className="space-y-6">
              {filteredTutors.map(tutor => (
                <div key={tutor.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start space-x-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                      <AcademicCapIcon className="h-10 w-10 text-gray-400" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="text-xl font-semibold text-gray-900">
                              {tutor.name}
                            </h3>
                            {tutor.isVerified && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Verified
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                            <span className="flex items-center">
                              <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
                              {tutor.rating} ({tutor.reviews} reviews)
                            </span>
                            <span className="flex items-center">
                              <MapPinIcon className="h-4 w-4 mr-1" />
                              {tutor.location}
                            </span>
                            <span className="flex items-center">
                              <ClockIcon className="h-4 w-4 mr-1" />
                              {tutor.availability}
                            </span>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary-600">
                            ${tutor.hourlyRate}
                          </div>
                          <div className="text-sm text-gray-500">per hour</div>
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <div className="flex flex-wrap gap-2">
                          {tutor.subjects.map(subject => (
                            <span
                              key={subject}
                              className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                            >
                              {subject}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-600 mb-4">
                        <span className="flex items-center">
                          <AcademicCapIcon className="h-4 w-4 mr-1" />
                          {tutor.education}
                        </span>
                        <span className="flex items-center">
                          <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                          {tutor.experience} experience
                        </span>
                      </div>
                      
                      <p className="text-gray-700 mb-4">{tutor.bio}</p>
                      
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => handleBookSession(tutor)}
                          className="btn-primary"
                        >
                          Book Session
                        </button>
                        <button 
                          onClick={() => handleViewProfile(tutor)}
                          className="btn-secondary"
                        >
                          View Profile
                        </button>
                        <button 
                          onClick={() => handleMessage(tutor)}
                          className="btn-secondary"
                        >
                          Message
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredTutors.length === 0 && !loading && (
              <div className="text-center py-12">
                <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tutors found</h3>
                <p className="text-gray-600">Try adjusting your filters or search terms</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 