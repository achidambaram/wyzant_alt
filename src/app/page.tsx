import Link from 'next/link'
import { 
  MagnifyingGlassIcon, 
  AcademicCapIcon, 
  ClockIcon, 
  StarIcon,
  UserGroupIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  SparklesIcon
} from '@heroicons/react/24/outline'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <AcademicCapIcon className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">EduMatch</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#how-it-works" className="text-gray-600 hover:text-primary-600 transition-colors">
                How it Works
              </Link>
              <Link href="#subjects" className="text-gray-600 hover:text-primary-600 transition-colors">
                Subjects
              </Link>
              <Link href="/meeting" className="text-gray-600 hover:text-primary-600 transition-colors">
                Meetings
              </Link>
              <Link href="#pricing" className="text-gray-600 hover:text-primary-600 transition-colors">
                Pricing
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/test-camera" className="btn-secondary">
                Test Camera
              </Link>
              <Link href="/meeting/test-room-demo" className="btn-secondary">
                Test Meeting
              </Link>
              <Link href="/auth/signin" className="btn-secondary">
                Sign In
              </Link>
              <Link href="/auth/signup" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="gradient-bg py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Find Your Perfect{' '}
              <span className="text-gradient">STEM Tutor</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              AI-powered matching connects you with qualified tutors in math, science, coding, and engineering. 
              Learn smarter, not harder.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/search" className="btn-primary text-lg px-8 py-3">
                <MagnifyingGlassIcon className="h-5 w-5 mr-2 inline" />
                Find a Tutor
              </Link>
              <Link href="/become-tutor" className="btn-secondary text-lg px-8 py-3">
                <AcademicCapIcon className="h-5 w-5 mr-2 inline" />
                Become a Tutor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose EduMatch?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We're building the future of tutoring with AI-powered matching and collaborative learning tools.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <SparklesIcon className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Matching</h3>
              <p className="text-gray-600">
                Our intelligent algorithm matches you with tutors based on learning style, goals, and availability.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <UserGroupIcon className="h-6 w-6 text-accent-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Rigorous Vetting</h3>
              <p className="text-gray-600">
                Only 15% of applicants become tutors. We verify credentials, experience, and teaching ability.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <ChartBarIcon className="h-6 w-6 text-secondary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Lower Fees</h3>
              <p className="text-gray-600">
                We take only 15% vs competitors' 25%. More money stays with tutors and students.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <ClockIcon className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Flexible Scheduling</h3>
              <p className="text-gray-600">
                Book sessions that fit your schedule. 24/7 availability with tutors worldwide.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <ShieldCheckIcon className="h-6 w-6 text-accent-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Built-in Tools</h3>
              <p className="text-gray-600">
                Whiteboards, code editors, and math equation tools integrated into every session.
              </p>
            </div>
            
            <div className="card text-center">
              <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <StarIcon className="h-6 w-6 text-secondary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Proven Results</h3>
              <p className="text-gray-600">
                94% of students improve their grades within 8 weeks of regular tutoring.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects Section */}
      <section id="subjects" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Expert Tutors in Every STEM Subject
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From basic algebra to advanced machine learning, we have tutors for every level and subject.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Mathematics', icon: '∑', color: 'primary' },
              { name: 'Physics', icon: '⚛', color: 'accent' },
              { name: 'Chemistry', icon: '🧪', color: 'secondary' },
              { name: 'Computer Science', icon: '💻', color: 'primary' },
              { name: 'Biology', icon: '🧬', color: 'accent' },
              { name: 'Engineering', icon: '⚙️', color: 'secondary' },
              { name: 'Statistics', icon: '📊', color: 'primary' },
              { name: 'Economics', icon: '📈', color: 'accent' },
            ].map((subject) => (
              <div key={subject.name} className="card text-center hover:shadow-soft transition-shadow cursor-pointer">
                <div className="text-4xl mb-3">{subject.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900">{subject.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of students who've found their perfect tutor match.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/search" className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors">
              Find Your Tutor
            </Link>
            <Link href="/auth/signup" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-medium py-3 px-8 rounded-lg transition-colors">
              Sign Up Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <AcademicCapIcon className="h-8 w-8 text-primary-400" />
                <span className="ml-2 text-xl font-bold">EduMatch</span>
              </div>
              <p className="text-gray-400">
                AI-powered tutoring that matches students with the perfect STEM tutors.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">For Students</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/search" className="hover:text-white transition-colors">Find a Tutor</Link></li>
                <li><Link href="/subjects" className="hover:text-white transition-colors">Browse Subjects</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">For Tutors</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/become-tutor" className="hover:text-white transition-colors">Apply to Teach</Link></li>
                <li><Link href="/tutor-resources" className="hover:text-white transition-colors">Resources</Link></li>
                <li><Link href="/tutor-pricing" className="hover:text-white transition-colors">Earnings</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 EduMatch. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
} 