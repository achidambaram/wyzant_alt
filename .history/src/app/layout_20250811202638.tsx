import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import 'katex/dist/katex.min.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/700.css'
import '@fontsource/open-sans/400.css'
import '@fontsource/open-sans/700.css'
import '@fontsource/lato/400.css'
import '@fontsource/lato/700.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/700.css'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/source-sans-pro/400.css'
import '@fontsource/source-sans-pro/700.css'
import '@fontsource/raleway/400.css'
import '@fontsource/raleway/700.css'
import '@fontsource/ubuntu/400.css'
import '@fontsource/ubuntu/700.css'
import '@fontsource/playfair-display/400.css'
import '@fontsource/playfair-display/700.css'
import '@fontsource/merriweather/400.css'
import '@fontsource/merriweather/700.css'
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