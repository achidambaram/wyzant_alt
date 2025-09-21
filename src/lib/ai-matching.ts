import prisma from './prisma'

export interface MatchScore {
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
}

export interface StudentPreferences {
  subjects: string[]
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
  learningGoals: string
  preferredSchedule: string
  maxHourlyRate: number
  preferredLocation?: string
  timezone: string
}

export interface TutorProfile {
  id: string
  subjects: string[]
  education: string
  experience: string
  hourlyRate: number
  availability: string
  averageRating: number
  totalSessions: number
  isVerified: boolean
  isActive: boolean
}

/**
 * AI-powered matching algorithm that calculates compatibility scores
 * between students and tutors based on multiple weighted factors
 */
export class AIMatchingEngine {
  private static readonly WEIGHTS = {
    subjectMatch: 0.25,      // Most important - subject alignment
    skillLevelMatch: 0.20,   // Teaching ability vs student level
    scheduleMatch: 0.20,     // Availability alignment
    learningStyleMatch: 0.15, // Teaching approach compatibility
    locationMatch: 0.10,     // Geographic proximity
    priceMatch: 0.10         // Budget compatibility
  }

  /**
   * Find the best tutors for a student based on their preferences
   */
  static async findBestMatches(
    studentId: string,
    limit: number = 10
  ): Promise<MatchScore[]> {
    try {
      // Get student profile and preferences
      const student = await prisma.studentProfile.findUnique({
        where: { userId: studentId },
        include: { user: true }
      })

      if (!student) {
        throw new Error('Student profile not found')
      }

      // Get all active, verified tutors
      const tutors = await prisma.tutorProfile.findMany({
        where: {
          isActive: true,
          isVerified: true,
          applicationStatus: 'APPROVED'
        },
        include: { user: true }
      })

      // Calculate match scores for each tutor
      const matchScores: MatchScore[] = []
      
      for (const tutor of tutors) {
        const score = this.calculateMatchScore(student, tutor)
        if (score.score > 0.3) { // Only include tutors with >30% match
          matchScores.push(score)
        }
      }

      // Sort by score (highest first) and return top matches
      return matchScores
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)

    } catch (error) {
      console.error('Error finding matches:', error)
      throw error
    }
  }

  /**
   * Calculate comprehensive match score between student and tutor
   */
  private static calculateMatchScore(
    student: any,
    tutor: TutorProfile
  ): MatchScore {
    const breakdown = {
      subjectMatch: this.calculateSubjectMatch(student.subjects, tutor.subjects),
      skillLevelMatch: this.calculateSkillLevelMatch(student.skillLevel, tutor.experience),
      scheduleMatch: this.calculateScheduleMatch(student.preferredSchedule, tutor.availability),
      learningStyleMatch: this.calculateLearningStyleMatch(student.learningGoals, tutor.education),
      locationMatch: this.calculateLocationMatch(student.user?.timezone, tutor.availability),
      priceMatch: this.calculatePriceMatch(student.maxHourlyRate || 100, tutor.hourlyRate)
    }

    // Calculate weighted score
    const score = Object.entries(breakdown).reduce((total, [key, value]) => {
      const weight = this.WEIGHTS[key as keyof typeof this.WEIGHTS]
      return total + (value * weight)
    }, 0)

    // Generate factors that contributed to the match
    const factors = this.generateMatchFactors(breakdown, score)

    return {
      tutorId: tutor.id,
      score,
      factors,
      breakdown
    }
  }

  /**
   * Calculate subject match score (0-1)
   */
  private static calculateSubjectMatch(
    studentSubjects: string[],
    tutorSubjects: string[]
  ): number {
    if (!studentSubjects.length || !tutorSubjects.length) return 0

    const intersection = studentSubjects.filter(subject =>
      tutorSubjects.some(tutorSubject =>
        this.normalizeSubject(tutorSubject).includes(this.normalizeSubject(subject)) ||
        this.normalizeSubject(subject).includes(this.normalizeSubject(tutorSubject))
      )
    )

    return intersection.length / studentSubjects.length
  }

  /**
   * Calculate skill level compatibility (0-1)
   */
  private static calculateSkillLevelMatch(
    studentLevel: string,
    tutorExperience: string
  ): number {
    const levelWeights = {
      'BEGINNER': 0.3,
      'INTERMEDIATE': 0.6,
      'ADVANCED': 0.8,
      'EXPERT': 1.0
    }

    const studentWeight = levelWeights[studentLevel as keyof typeof levelWeights] || 0.5
    
    // Parse tutor experience (e.g., "5 years", "PhD", "10+ years")
    const experienceYears = this.parseExperience(tutorExperience)
    const experienceWeight = Math.min(experienceYears / 10, 1.0) // Cap at 10 years

    // Higher score for tutors with appropriate experience level
    const levelDifference = Math.abs(studentWeight - experienceWeight)
    return Math.max(0, 1 - levelDifference)
  }

  /**
   * Calculate schedule compatibility (0-1)
   */
  private static calculateScheduleMatch(
    studentSchedule: string,
    tutorAvailability: string
  ): number {
    // Simple overlap calculation - in production, use proper time parsing
    const studentTimes = this.parseSchedule(studentSchedule)
    const tutorTimes = this.parseSchedule(tutorAvailability)
    
    if (!studentTimes.length || !tutorTimes.length) return 0

    const overlap = studentTimes.filter(time => tutorTimes.includes(time))
    return overlap.length / studentTimes.length
  }

  /**
   * Calculate learning style compatibility (0-1)
   */
  private static calculateLearningStyleMatch(
    learningGoals: string,
    education: string
  ): number {
    // Analyze learning goals and education for compatibility
    const goalKeywords = learningGoals.toLowerCase().split(' ')
    const educationKeywords = education.toLowerCase().split(' ')
    
    const commonKeywords = goalKeywords.filter(keyword =>
      educationKeywords.includes(keyword)
    )
    
    return Math.min(commonKeywords.length / Math.max(goalKeywords.length, 1), 1)
  }

  /**
   * Calculate location/timezone compatibility (0-1)
   */
  private static calculateLocationMatch(
    studentTimezone?: string,
    tutorAvailability?: string
  ): number {
    if (!studentTimezone || !tutorAvailability) return 0.5 // Default neutral score
    
    // Simple timezone compatibility - in production, use proper timezone calculations
    const timezoneMatch = this.calculateTimezoneOverlap(studentTimezone, tutorAvailability)
    return timezoneMatch
  }

  /**
   * Calculate price compatibility (0-1)
   */
  private static calculatePriceMatch(
    maxStudentRate: number,
    tutorRate: number
  ): number {
    if (tutorRate <= maxStudentRate) {
      // Perfect match if within budget
      return 1.0
    } else {
      // Penalty for over-budget, but not complete exclusion
      const overage = (tutorRate - maxStudentRate) / maxStudentRate
      return Math.max(0, 1 - (overage * 0.5))
    }
  }

  /**
   * Generate human-readable factors that contributed to the match
   */
  private static generateMatchFactors(
    breakdown: any,
    totalScore: number
  ): string[] {
    const factors: string[] = []
    
    if (breakdown.subjectMatch > 0.8) {
      factors.push('Excellent subject match')
    } else if (breakdown.subjectMatch > 0.5) {
      factors.push('Good subject coverage')
    }

    if (breakdown.skillLevelMatch > 0.8) {
      factors.push('Perfect skill level alignment')
    }

    if (breakdown.scheduleMatch > 0.8) {
      factors.push('Schedule compatibility')
    }

    if (breakdown.priceMatch > 0.9) {
      factors.push('Within budget')
    }

    if (totalScore > 0.8) {
      factors.push('High overall compatibility')
    }

    return factors.length > 0 ? factors : ['Good general match']
  }

  /**
   * Helper methods for parsing and normalization
   */
  private static normalizeSubject(subject: string): string {
    return subject.toLowerCase().replace(/[^a-z]/g, '')
  }

  private static parseExperience(experience: string): number {
    const match = experience.match(/(\d+)/)
    return match ? parseInt(match[1]) : 5 // Default to 5 years
  }

  private static parseSchedule(schedule: string): string[] {
    // Simple parsing - in production, use proper time parsing library
    return schedule.toLowerCase().split(/[,\s]+/).filter(Boolean)
  }

  private static calculateTimezoneOverlap(
    studentTz: string,
    tutorAvailability: string
  ): number {
    // Simplified timezone calculation
    // In production, use proper timezone libraries like moment-timezone
    const commonTimezones = ['pst', 'mst', 'cst', 'est', 'utc']
    const studentTzLower = studentTz.toLowerCase()
    const availabilityLower = tutorAvailability.toLowerCase()
    
    if (commonTimezones.some(tz => 
      studentTzLower.includes(tz) && availabilityLower.includes(tz)
    )) {
      return 1.0
    }
    
    return 0.5 // Neutral score for unknown timezones
  }

  /**
   * Get detailed match analysis for a specific student-tutor pair
   */
  static async getDetailedMatch(
    studentId: string,
    tutorId: string
  ): Promise<MatchScore | null> {
    try {
      const student = await prisma.studentProfile.findUnique({
        where: { userId: studentId },
        include: { user: true }
      })

      const tutor = await prisma.tutorProfile.findUnique({
        where: { id: tutorId }
      })

      if (!student || !tutor) return null

      return this.calculateMatchScore(student, tutor)
    } catch (error) {
      console.error('Error getting detailed match:', error)
      return null
    }
  }
} 