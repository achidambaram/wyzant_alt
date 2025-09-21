import { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import prisma from './prisma'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          }
        })

        if (!user || !user.password) {
          return null
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(credentials.password, user.password)
        
        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      }
    }),
    // GoogleProvider({
    //   clientId: process.env.GOOGLE_CLIENT_ID!,
    //   clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    // })
  ],
  session: {
    strategy: 'jwt'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id as string
        (session.user as any).role = token.role
      }
      return session
    },
    async signIn({ user, account, profile }) {
      // Temporarily disabled Google sign-in
      // if (account?.provider === 'google') {
      //   // Handle Google sign-in
      //   const existingUser = await prisma.user.findUnique({
      //     where: { email: user.email! }
      //   })
      //   
      //   if (!existingUser) {
      //     // Create new user from Google
      //       await prisma.user.create({
      //         data: {
      //           email: user.email!,
      //           name: user.name,
      //           image: user.image,
      //           role: 'STUDENT', // Default role for Google users
      //           studentProfile: {
      //             create: {
      //               subjects: [],
      //                   skillLevel: 'BEGINNER',
      //                   learningGoals: '',
      //                   preferredSchedule: '',
      //                 }
      //               }
      //             }
      //           })
      //         }
      //       }
      // }
      return true
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  secret: process.env.NEXTAUTH_SECRET,
} 