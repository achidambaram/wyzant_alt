'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { 
  AcademicCapIcon,
  CheckCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  SparklesIcon,
  DocumentArrowUpIcon,
  XMarkIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

const benefits = [
  {
    icon: CurrencyDollarIcon,
    title: 'Higher Earnings',
    description: 'Keep 85% of your hourly rate vs competitors\' 75%'
  },
  {
    icon: UserGroupIcon,
    title: 'Quality Students',
    description: 'AI-matched students who are serious about learning'
  },
  {
    icon: ClockIcon,
    title: 'Flexible Schedule',
    description: 'Teach when you want, from anywhere in the world'
  },
  {
    icon: SparklesIcon,
    title: 'Built-in Tools',
    description: 'Access to whiteboards, code editors, and more'
  }
]

const subjects = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 
  'Computer Science', 'Engineering', 'Statistics', 'Economics'
]

const educationLevels = [
  'High School', 'Associate\'s Degree', 'Bachelor\'s Degree', 
  'Master\'s Degree', 'PhD', 'Professional Certification'
]

const timeSlots = [
  '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM',
  '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM'
]

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

interface FormErrors {
  [key: string]: string
}

export default function BecomeTutorPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subjects: [] as string[],
    education: '',
    institution: '',
    experience: '',
    bio: '',
    hourlyRate: '',
    availability: {} as Record<string, string[]>,
    timezone: '',
    resume: null as File | null,
    certifications: [] as File[],
    videoIntro: null as File | null
  })

  // Temporary fix for build issue
  if (typeof window === 'undefined') {
    return <div>Loading...</div>
  }

  const fileInputRefs = {
    resume: useRef<HTMLInputElement>(null),
    certifications: useRef<HTMLInputElement>(null),
    videoIntro: useRef<HTMLInputElement>(null)
  }

  const validateField = (field: string, value: any): string => {
    switch (field) {
      case 'firstName':
        return value.length < 2 ? 'First name must be at least 2 characters' : ''
      case 'lastName':
        return value.length < 2 ? 'Last name must be at least 2 characters' : ''
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return !emailRegex.test(value) ? 'Please enter a valid email address' : ''
      case 'phone':
        if (value && value.length < 10) return 'Phone number must be at least 10 digits'
        return ''
      case 'subjects':
        return value.length === 0 ? 'Please select at least one subject' : ''
      case 'education':
        return !value ? 'Please select your education level' : ''
      case 'institution':
        return value.length < 3 ? 'Institution name must be at least 3 characters' : ''
      case 'experience':
        return value.length < 3 ? 'Please describe your experience' : ''
      case 'bio':
        return value.length < 50 ? 'Bio must be at least 50 characters' : ''
      case 'hourlyRate':
        const rate = parseFloat(value)
        return isNaN(rate) || rate < 20 || rate > 200 ? 'Hourly rate must be between $20-$200' : ''
      case 'availability':
        const hasAvailability = Object.values(value as Record<string, string[]>).some(slots => slots.length > 0)
        return !hasAvailability ? 'Please select at least one time slot' : ''
      case 'timezone':
        return !value ? 'Please select your timezone' : ''
      default:
        return ''
    }
  }

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: FormErrors = {}
    
    switch (stepNumber) {
      case 1:
        ['firstName', 'lastName', 'email'].forEach(field => {
          const error = validateField(field, formData[field as keyof typeof formData])
          if (error) newErrors[field] = error
        })
        break
      case 2:
        ['subjects', 'education', 'institution'].forEach(field => {
          const error = validateField(field, formData[field as keyof typeof formData])
          if (error) newErrors[field] = error
        })
        break
      case 3:
        ['experience', 'bio', 'hourlyRate'].forEach(field => {
          const error = validateField(field, formData[field as keyof typeof formData])
          if (error) newErrors[field] = error
        })
        break
      case 4:
        ['availability', 'timezone'].forEach(field => {
          const error = validateField(field, formData[field as keyof typeof formData])
          if (error) newErrors[field] = error
        })
        break
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: string, value: string | string[] | Record<string, string[]>) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }))
  }

  const handleFileUpload = (field: string, files: FileList | null) => {
    if (!files) return
    
    if (field === 'resume' || field === 'videoIntro') {
      setFormData(prev => ({ ...prev, [field]: files[0] }))
    } else if (field === 'certifications') {
      setFormData(prev => ({ ...prev, [field]: Array.from(files) }))
    }
  }

  const removeFile = (field: string, index?: number) => {
    if (field === 'resume' || field === 'videoIntro') {
      setFormData(prev => ({ ...prev, [field]: null }))
    } else if (field === 'certifications' && typeof index === 'number') {
      setFormData(prev => ({
        ...prev,
        [field]: prev.certifications.filter((_, i) => i !== index)
      }))
    }
  }

  const toggleTimeSlot = (day: string, time: string) => {
    setFormData(prev => {
      const currentSlots = prev.availability[day] || []
      const newSlots = currentSlots.includes(time)
        ? currentSlots.filter(t => t !== time)
        : [...currentSlots, time]
      
      return {
        ...prev,
        availability: {
          ...prev.availability,
          [day]: newSlots
        }
      }
    })
  }

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, 4))
    }
  }
  
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1))

  const isStepValid = () => {
    // Don't call validateStep here to avoid infinite re-renders
    // Just check if there are any errors for the current step
    const stepErrors = Object.keys(errors).filter(key => {
      switch (step) {
        case 1:
          return ['firstName', 'lastName', 'email'].includes(key) && errors[key]
        case 2:
          return ['subjects', 'education', 'institution'].includes(key) && errors[key]
        case 3:
          return ['experience', 'bio', 'hourlyRate'].includes(key) && errors[key]
        case 4:
          return ['availability', 'timezone'].includes(key) && errors[key]
        default:
          return false
      }
    })
    return stepErrors.length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate the current step before submitting
    if (!validateStep(step)) return

    setIsSubmitting(true)
    setSubmitError('')

    try {
      // Create FormData for file uploads
      const submitData = new FormData()
      submitData.append('name', `${formData.firstName} ${formData.lastName}`)
      submitData.append('email', formData.email)
      submitData.append('password', 'temporary-password-123')
      submitData.append('role', 'TUTOR')
      submitData.append('phone', formData.phone)
      submitData.append('subjects', JSON.stringify(formData.subjects))
      submitData.append('education', formData.education)
      submitData.append('institution', formData.institution)
      submitData.append('experience', formData.experience)
      submitData.append('bio', formData.bio)
      submitData.append('hourlyRate', formData.hourlyRate)
      submitData.append('availability', JSON.stringify(formData.availability))
      submitData.append('timezone', formData.timezone)
      
      if (formData.resume) {
        submitData.append('resume', formData.resume)
      }
      if (formData.videoIntro) {
        submitData.append('videoIntro', formData.videoIntro)
      }
      formData.certifications.forEach((cert, index) => {
        submitData.append(`certification_${index}`, cert)
      })

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        body: submitData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit application')
      }

      setStep(5)
      
    } catch (error) {
      console.error('Submission error:', error)
      setSubmitError(error instanceof Error ? error.message : 'Failed to submit application')
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className={`input-field ${errors.firstName ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    required
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      {errors.firstName}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className={`input-field ${errors.lastName ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    required
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`input-field ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  required
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className={`input-field ${errors.phone ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Education & Subjects</h3>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What subjects can you teach? *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {subjects.map(subject => (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => handleSubjectToggle(subject)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        formData.subjects.includes(subject)
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
                {errors.subjects && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.subjects}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Highest Education Level *
                  </label>
                  <select
                    value={formData.education}
                    onChange={(e) => handleInputChange('education', e.target.value)}
                    className={`input-field ${errors.education ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    required
                  >
                    <option value="">Select Education Level</option>
                    {educationLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                  {errors.education && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      {errors.education}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Institution *
                  </label>
                  <input
                    type="text"
                    value={formData.institution}
                    onChange={(e) => handleInputChange('institution', e.target.value)}
                    className={`input-field ${errors.institution ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="University, College, or Organization"
                    required
                  />
                  {errors.institution && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      {errors.institution}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Experience & Pricing</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of Teaching Experience *
                </label>
                <input
                  type="text"
                  value={formData.experience}
                  onChange={(e) => handleInputChange('experience', e.target.value)}
                  className={`input-field ${errors.experience ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="e.g., 5 years"
                  required
                />
                {errors.experience && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.experience}
                  </p>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio/Teaching Philosophy *
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className={`input-field ${errors.bio ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  rows={4}
                  placeholder="Tell us about your teaching approach, experience, and what makes you a great tutor..."
                  required
                />
                {errors.bio && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.bio}
                  </p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  {formData.bio.length}/50 characters minimum
                </p>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hourly Rate (USD) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    value={formData.hourlyRate}
                    onChange={(e) => handleInputChange('hourlyRate', e.target.value)}
                    className={`input-field pl-8 ${errors.hourlyRate ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="50"
                    min="20"
                    max="200"
                    required
                  />
                </div>
                {errors.hourlyRate && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.hourlyRate}
                  </p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  Recommended range: $30-150 per hour
                </p>
              </div>

              {/* File Uploads */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resume/CV *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                    <input
                      ref={fileInputRefs.resume}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => handleFileUpload('resume', e.target.files)}
                      className="hidden"
                    />
                    {!formData.resume ? (
                      <button
                        type="button"
                        onClick={() => fileInputRefs.resume.current?.click()}
                        className="flex flex-col items-center space-y-2 text-gray-600 hover:text-primary-600"
                      >
                        <DocumentArrowUpIcon className="h-8 w-8" />
                        <span>Click to upload resume (PDF, DOC, DOCX)</span>
                        <span className="text-sm">Max 5MB</span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <span className="text-green-800">{formData.resume.name}</span>
                        <button
                          type="button"
                          onClick={() => removeFile('resume')}
                          className="text-green-600 hover:text-green-800"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Certifications (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                    <input
                      ref={fileInputRefs.certifications}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      multiple
                      onChange={(e) => handleFileUpload('certifications', e.target.files)}
                      className="hidden"
                    />
                    {formData.certifications.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => fileInputRefs.certifications.current?.click()}
                        className="flex flex-col items-center space-y-2 text-gray-600 hover:text-primary-600"
                      >
                        <DocumentArrowUpIcon className="h-8 w-8" />
                        <span>Click to upload certifications</span>
                        <span className="text-sm">Max 5 files, 5MB each</span>
                      </button>
                    ) : (
                      <div className="space-y-2">
                        {formData.certifications.map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <span className="text-blue-800">{file.name}</span>
                            <button
                              type="button"
                              onClick={() => removeFile('certifications', index)}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <XMarkIcon className="h-5 w-5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => fileInputRefs.certifications.current?.click()}
                          className="text-sm text-primary-600 hover:text-primary-800"
                        >
                          + Add more files
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video Introduction (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                    <input
                      ref={fileInputRefs.videoIntro}
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleFileUpload('videoIntro', e.target.files)}
                      className="hidden"
                    />
                    {!formData.videoIntro ? (
                      <button
                        type="button"
                        onClick={() => fileInputRefs.videoIntro.current?.click()}
                        className="flex flex-col items-center space-y-2 text-gray-600 hover:text-primary-600"
                      >
                        <DocumentArrowUpIcon className="h-8 w-8" />
                        <span>Click to upload video introduction</span>
                        <span className="text-sm">Max 50MB, 2 minutes</span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
                        <span className="text-purple-800">{formData.videoIntro.name}</span>
                        <button
                          type="button"
                          onClick={() => removeFile('videoIntro')}
                          className="text-purple-600 hover:text-purple-800"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Availability & Preferences</h3>
              
              {/* Availability Calendar */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  When are you available to teach? *
                </label>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-8 bg-gray-50 border-b border-gray-200">
                    <div className="p-3 text-sm font-medium text-gray-700 text-center">Time</div>
                    {daysOfWeek.map(day => (
                      <div key={day} className="p-3 text-sm font-medium text-gray-700 text-center">
                        {day.slice(0, 3)}
                      </div>
                    ))}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {timeSlots.map(time => (
                      <div key={time} className="grid grid-cols-8 border-b border-gray-100 hover:bg-gray-50">
                        <div className="p-3 text-sm text-gray-600 text-center border-r border-gray-100">
                          {time}
                        </div>
                        {daysOfWeek.map(day => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleTimeSlot(day, time)}
                            className={`p-3 text-sm transition-colors ${
                              formData.availability[day]?.includes(time)
                                ? 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                                : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                            }`}
                          >
                            {formData.availability[day]?.includes(time) ? '✓' : ''}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
                {errors.availability && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.availability}
                  </p>
                )}
                <p className="mt-2 text-sm text-gray-500">
                  Click on time slots to select your availability. Selected slots will be highlighted.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Timezone *
                </label>
                <select
                  value={formData.timezone}
                  onChange={(e) => handleInputChange('timezone', e.target.value)}
                  className={`input-field ${errors.timezone ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  required
                >
                  <option value="">Select Timezone</option>
                  <option value="PST">Pacific Time (PST/PDT)</option>
                  <option value="MST">Mountain Time (MST/MDT)</option>
                  <option value="CST">Central Time (CST/CDT)</option>
                  <option value="EST">Eastern Time (EST/EDT)</option>
                  <option value="UTC">UTC/GMT</option>
                  <option value="Other">Other</option>
                </select>
                {errors.timezone && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                    {errors.timezone}
                  </p>
                )}
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Application Submitted Successfully!</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Thank you for your interest in becoming a tutor with EduMatch. We've received your application and will review it within 48 hours.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
              <h4 className="font-medium text-blue-900 mb-2">What happens next?</h4>
              <ol className="text-sm text-blue-800 space-y-1 text-left">
                <li>1. We review your application within 48 hours</li>
                <li>2. If approved, you'll complete a background check</li>
                <li>3. Set up your profile and start accepting students</li>
                <li>4. Begin earning with your first tutoring session!</li>
              </ol>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => window.location.href = '/'}
                className="btn-primary"
              >
                Return to Home
              </button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Become a Tutor</h1>
          <p className="text-gray-600">Join our community of qualified STEM educators</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Benefits Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Why Teach with EduMatch?</h2>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="h-4 w-4 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 text-sm">{benefit.title}</h3>
                      <p className="text-gray-600 text-sm">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 p-4 bg-primary-50 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">15%</div>
                  <div className="text-sm text-primary-700">Platform Fee</div>
                  <div className="text-xs text-primary-600 mt-1">vs 25% elsewhere</div>
                </div>
              </div>
            </div>
          </div>

          {/* Application Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {/* Progress Steps */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  {[1, 2, 3, 4, 5].map((stepNumber) => (
                    <div key={stepNumber} className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        stepNumber < step
                          ? 'bg-primary-600 text-white'
                          : stepNumber === step
                          ? 'bg-primary-100 text-primary-600'
                          : 'bg-gray-200 text-gray-500'
                      }`}>
                        {stepNumber < step ? (
                          <CheckCircleIcon className="h-5 w-5" />
                        ) : stepNumber === 5 ? (
                          <CheckCircleIcon className="h-5 w-5" />
                        ) : (
                          stepNumber
                        )}
                      </div>
                      {stepNumber < 5 && (
                        <div className={`w-16 h-0.5 mx-2 ${
                          stepNumber < step ? 'bg-primary-600' : 'bg-gray-200'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-500">
                  <span>Personal Info</span>
                  <span>Education</span>
                  <span>Experience</span>
                  <span>Availability</span>
                  <span>Success</span>
                </div>
              </div>

              {/* Error Message */}
              {submitError && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800">{submitError}</p>
                </div>
              )}

              {/* Form Content */}
              <form onSubmit={handleSubmit}>
                {renderStep()}

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={prevStep}
                    disabled={step === 1}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      disabled={!isStepValid()}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting || !isStepValid()}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Application Process Info */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">What happens next?</h3>
              <ol className="text-sm text-blue-800 space-y-1">
                <li>1. We review your application within 48 hours</li>
                <li>2. If approved, you'll complete a background check</li>
                <li>3. Set up your profile and start accepting students</li>
                <li>4. Begin earning with your first tutoring session!</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 