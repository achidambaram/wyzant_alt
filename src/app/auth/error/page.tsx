'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { 
  ExclamationTriangleIcon,
  ArrowLeftIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline'

export default function AuthErrorPage() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  const getErrorMessage = (error: string | null) => {
    switch (error) {
      case 'Configuration':
        return 'There is a problem with the server configuration.'
      case 'AccessDenied':
        return 'You do not have permission to sign in.'
      case 'Verification':
        return 'The verification link has expired or has already been used.'
      case 'Default':
      default:
        return 'An error occurred during authentication. Please try again.'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <AcademicCapIcon className="h-12 w-12 text-primary-600" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Authentication Error
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Something went wrong during sign in
          </p>
        </div>

        {/* Error Message */}
        <div className="bg-white rounded-xl shadow-soft p-8">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
            </div>
            
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Authentication Failed
            </h3>
            
            <p className="text-sm text-gray-600 mb-6">
              {getErrorMessage(error)}
            </p>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Link
                href="/auth/signin"
                className="w-full btn-primary py-3 text-base font-medium"
              >
                Try Again
              </Link>
              
              <Link
                href="/"
                className="w-full btn-secondary py-3 text-base font-medium"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2 inline" />
                Back to Home
              </Link>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Need help?{' '}
            <Link href="/contact" className="font-medium text-primary-600 hover:text-primary-500">
              Contact support
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
} 