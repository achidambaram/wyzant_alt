'use client'

import { useState } from 'react'
import { 
  MagnifyingGlassIcon, 
  FunnelIcon,
  StarIcon,
  MapPinIcon,
  ClockIcon,
  AcademicCapIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline'

// Mock data for demonstration
const mockTutors = [
  {
    id: 1,
    name: 'Dr. Sarah Chen',
    subjects: ['Mathematics', 'Physics'],
    rating: 4.9,
    reviews: 127,
    hourlyRate: 85,
    location: 'San Francisco, CA',
    availability: 'Mon-Fri, 6PM-10PM',
    education: 'PhD Physics, Stanford',
    experience: '8 years',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    bio: 'Experienced physics and math tutor with a passion for making complex concepts accessible. Specializes in AP Physics and Calculus.'
  },
  {
    id: 2,
    name: 'Prof. Michael Rodriguez',
    subjects: ['Computer Science', 'Mathematics'],
    rating: 4.8,
    reviews: 89,
    hourlyRate: 95,
    location: 'Austin, TX',
    availability: 'Weekends, 9AM-6PM',
    education: 'MS Computer Science, MIT',
    experience: '12 years',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    bio: 'Software engineer turned educator. Expert in Python, Java, and advanced algorithms. Great with high school and college students.'
  },
  {
    id: 3,
    name: 'Dr. Emily Watson',
    subjects: ['Chemistry', 'Biology'],
    rating: 4.9,
    reviews: 156,
    hourlyRate: 75,
    location: 'Boston, MA',
    availability: 'Mon-Sun, 2PM-8PM',
    education: 'PhD Chemistry, Harvard',
    experience: '10 years',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    bio: 'Research chemist with extensive teaching experience. Makes chemistry fun and understandable for all levels.'
  },
  {
    id: 4,
    name: 'Alex Thompson',
    subjects: ['Engineering', 'Mathematics'],
    rating: 4.7,
    reviews: 73,
    hourlyRate: 65,
    location: 'Seattle, WA',
    availability: 'Mon-Fri, 4PM-9PM',
    education: 'BS Engineering, UW',
    experience: '5 years',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    bio: 'Mechanical engineer who loves teaching. Great at breaking down complex engineering concepts into simple terms.'
  }
]

const subjects = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 
  'Computer Science', 'Engineering', 'Statistics', 'Economics'
]

const locations = [
  'San Francisco, CA', 'Austin, TX', 'Boston, MA', 'Seattle, WA',
  'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Remote'
]

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('')
  const [priceRange, setPriceRange] = useState([0, 200])
  const [showFilters, setShowFilters] = useState(false)

  const filteredTutors = mockTutors.filter(tutor => {
    const matchesSearch = tutor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tutor.subjects.some(subject => subject.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesSubject = !selectedSubject || tutor.subjects.includes(selectedSubject)
    const matchesLocation = !selectedLocation || tutor.location === selectedLocation
    const matchesPrice = tutor.hourlyRate >= priceRange[0] && tutor.hourlyRate <= priceRange[1]
    
    return matchesSearch && matchesSubject && matchesLocation && matchesPrice
  })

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
                Showing {filteredTutors.length} of {mockTutors.length} tutors
              </p>
            </div>

            <div className="space-y-6">
              {filteredTutors.map(tutor => (
                <div key={tutor.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start space-x-4">
                    <img
                      src={tutor.avatar}
                      alt={tutor.name}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">
                            {tutor.name}
                          </h3>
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
                        <button className="btn-primary">
                          Book Session
                        </button>
                        <button className="btn-secondary">
                          View Profile
                        </button>
                        <button className="btn-secondary">
                          Message
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredTutors.length === 0 && (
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