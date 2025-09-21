import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Get query parameters
    const searchTerm = searchParams.get('search') || ''
    const subject = searchParams.get('subject') || ''
    const location = searchParams.get('location') || ''
    const minPrice = searchParams.get('minPrice') || '0'
    const maxPrice = searchParams.get('maxPrice') || '200'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    
    // Build where clause for filtering
    const where: any = {
      role: 'TUTOR',
      tutorProfile: {
        isActive: true,
        isVerified: true,
        applicationStatus: 'APPROVED',
        hourlyRate: {
          gte: parseFloat(minPrice),
          lte: parseFloat(maxPrice)
        }
      }
    }

    // Add subject filter
    if (subject) {
      where.tutorProfile.subjects = {
        has: subject
      }
    }

    // Add search term filter
    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { tutorProfile: { bio: { contains: searchTerm, mode: 'insensitive' } } },
        { tutorProfile: { subjects: { has: searchTerm } } }
      ]
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Get tutors with pagination
    const [tutors, totalCount] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          tutorProfile: {
            select: {
              bio: true,
              hourlyRate: true,
              subjects: true,
              education: true,
              institution: true,
              experience: true,
              availability: true,
              totalSessions: true,
              totalHours: true,
              averageRating: true,
              isVerified: true,
            }
          },
          reviewsReceived: {
            select: {
              rating: true,
              comment: true,
              createdAt: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: {
          tutorProfile: {
            averageRating: 'desc'
          }
        }
      }),
      prisma.user.count({ where })
    ])

    // Process tutors to include calculated fields
    const processedTutors = tutors.map((tutor: any) => {
      const reviews = tutor.reviewsReceived
      const totalReviews = reviews.length
      const averageRating = totalReviews > 0 
        ? reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / totalReviews
        : 0

      return {
        id: tutor.id,
        name: tutor.name,
        email: tutor.email,
        image: tutor.image,
        subjects: tutor.tutorProfile?.subjects || [],
        rating: Math.round(averageRating * 10) / 10,
        reviews: totalReviews,
        hourlyRate: tutor.tutorProfile?.hourlyRate || 0,
        location: tutor.timezone || 'Remote',
        availability: tutor.tutorProfile?.availability || '',
        education: tutor.tutorProfile?.education || '',
        experience: tutor.tutorProfile?.experience || '',
        bio: tutor.tutorProfile?.bio || '',
        totalSessions: tutor.tutorProfile?.totalSessions || 0,
        totalHours: tutor.tutorProfile?.totalHours || 0,
        isVerified: tutor.tutorProfile?.isVerified || false,
      }
    })

    return NextResponse.json({
      tutors: processedTutors,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    })

  } catch (error) {
    console.error('Error finding tutors:', error)
    return NextResponse.json(
      { error: 'Failed to find tutors' },
      { status: 500 }
    )
  }
}

 