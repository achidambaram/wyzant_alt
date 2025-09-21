import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import 'katex/dist/katex.min.css'
import { NextAuthProvider } from '@/components/NextAuthProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'EduMatch - Find Your Perfect STEM Tutor',
  description: 'AI-powered matching for STEM tutoring. Connect with qualified tutors in math, science, coding, and engineering.',
  keywords: 'tutoring, STEM, math, science, coding, engineering, online learning',
  authors: [{ name: 'EduMatch Team' }],
  openGraph: {
    title: 'EduMatch - Find Your Perfect STEM Tutor',
    description: 'AI-powered matching for STEM tutoring. Connect with qualified tutors in math, science, coding, and engineering.',
    type: 'website',
    locale: 'en_US',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <NextAuthProvider>
          <div className="min-h-screen bg-gray-50">
            {children}
          </div>
        </NextAuthProvider>
      </body>
    </html>
  )
} 