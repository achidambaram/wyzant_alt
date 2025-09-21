'use client'

import { useEffect } from 'react'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { AcademicCapIcon } from '@heroicons/react/24/outline'

export default function SignOutPage() {
  const router = useRouter()

  useEffect(() => {
    // Automatically sign out when this page loads
    signOut({ redirect: false })
    
    // Redirect to home after a short delay
    const timer = setTimeout(() => {
      router.push('/')
    }, 2000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        <div className="flex justify-center">
          <AcademicCapIcon className="h-12 w-12 text-primary-600" />
        </div>
        
        <h2 className="text-3xl font-bold text-gray-900">
          Signing Out
        </h2>
        
        <p className="text-gray-600">
          You have been successfully signed out. Redirecting to home page...
        </p>
        
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    </div>
  )
} 