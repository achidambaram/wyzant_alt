# EduMatch - AI-Powered STEM Tutoring Platform

EduMatch is a modern, intelligent tutoring platform that uses AI algorithms to match students with the perfect STEM tutors based on multiple compatibility factors.

## 🚀 Features Implemented

### ✅ Authentication System
- **NextAuth.js Integration**: Complete authentication with Google OAuth and email/password
- **User Registration**: Sign up as either a Student or Tutor with role-based profiles
- **Protected Routes**: Middleware-based route protection for authenticated users
- **Session Management**: JWT-based session handling with secure cookies

### ✅ Database Schema
- **Prisma ORM**: Type-safe database operations with PostgreSQL
- **Comprehensive Models**: User, StudentProfile, TutorProfile, Session, Review, and more
- **Relationships**: Proper foreign key relationships and data integrity
- **Migrations**: Database schema versioning and updates

### ✅ AI Matching Algorithm
- **Intelligent Scoring**: Multi-factor compatibility calculation (0-100%)
- **Weighted Factors**:
  - Subject Match (25%): Academic subject alignment
  - Skill Level Match (20%): Student level vs tutor expertise
  - Schedule Match (20%): Availability compatibility
  - Learning Style Match (15%): Teaching approach alignment
  - Location/Timezone (10%): Geographic and time compatibility
  - Price Match (10%): Budget alignment
- **Real-time Matching**: Dynamic tutor recommendations based on student preferences
- **Detailed Breakdown**: Transparent scoring with factor explanations

## 🏗️ Architecture

### Frontend
- **Next.js 14**: App Router with TypeScript
- **Tailwind CSS**: Modern, responsive design system
- **Heroicons**: Beautiful, consistent iconography
- **Responsive Design**: Mobile-first approach with modern UI/UX

### Backend
- **API Routes**: RESTful endpoints with proper error handling
- **Authentication**: NextAuth.js with custom providers
- **Database**: Prisma with PostgreSQL
- **Middleware**: Route protection and role-based access control

### AI/ML
- **Matching Engine**: Sophisticated algorithm for tutor-student compatibility
- **Scoring System**: Multi-dimensional analysis with configurable weights
- **Performance Optimization**: Efficient filtering and ranking algorithms

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Google OAuth credentials (for Google sign-in)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd edumatch
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/edumatch"
   NEXTAUTH_SECRET="your-secret-key"
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Database Setup**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Available Routes

### Public Routes
- `/` - Landing page
- `/auth/signin` - Sign in page
- `/auth/signup` - Registration page
- `/auth/error` - Authentication error page

### Protected Routes
- `/dashboard` - User dashboard (role-based content)
- `/test-matching` - AI matching algorithm test page
- `/api/dashboard/stats` - Dashboard statistics API
- `/api/matching/find-tutors` - AI matching API

## 🔐 Authentication Flow

1. **User Registration**
   - Choose role (Student/Tutor)
   - Fill in profile information
   - Email verification (auto-verified for demo)

2. **User Login**
   - Email/password authentication
   - Google OAuth integration
   - Session management

3. **Role-Based Access**
   - Students: Can search for tutors, view matches
   - Tutors: Can manage profile, view requests
   - Admins: Full system access

## 🤖 AI Matching Algorithm

### How It Works
The AI matching engine analyzes multiple compatibility factors between students and tutors:

1. **Subject Alignment**: Matches academic subjects and specializations
2. **Skill Level Compatibility**: Aligns student level with tutor expertise
3. **Schedule Matching**: Finds overlapping availability windows
4. **Learning Style**: Analyzes teaching approach compatibility
5. **Geographic/Timezone**: Considers location and time constraints
6. **Budget Compatibility**: Ensures price alignment

### Scoring System
- **Perfect Match**: 90-100%
- **Excellent Match**: 80-89%
- **Good Match**: 70-79%
- **Fair Match**: 60-69%
- **Basic Match**: 30-59%

### Example Match Factors
- "Excellent subject match"
- "Perfect skill level alignment"
- "Schedule compatibility"
- "Within budget"
- "High overall compatibility"

## 🧪 Testing the AI Matching

1. **Sign up as a Student**
2. **Navigate to `/test-matching`**
3. **Click "Find Compatible Tutors"**
4. **View detailed match analysis**

The system will show:
- Overall compatibility score
- Individual factor breakdowns
- Match explanation factors
- Tutor profile information

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `GET /api/auth/signin` - Sign in page
- `GET /api/auth/signout` - Sign out

### Dashboard
- `GET /api/dashboard/stats` - User statistics

### AI Matching
- `GET /api/matching/find-tutors` - Find compatible tutors
- `POST /api/matching/find-tutors` - Update preferences and find matches

## 🎨 UI Components

### Design System
- **Color Palette**: Primary, accent, and neutral colors
- **Typography**: Inter font family for readability
- **Spacing**: Consistent 8px grid system
- **Shadows**: Soft, modern shadow system

### Component Library
- **Buttons**: Primary, secondary, and disabled states
- **Forms**: Input fields with validation
- **Cards**: Consistent card layouts
- **Icons**: Heroicons integration

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables
Ensure all production environment variables are set:
- Database connection string
- NextAuth secrets
- OAuth provider credentials
- API endpoints

### Database
- Run Prisma migrations: `npx prisma migrate deploy`
- Ensure database is accessible from production environment

## 🔮 Future Enhancements

### Planned Features
- **Real-time Chat**: In-app messaging system
- **Video Calls**: Integrated video tutoring sessions
- **Payment Processing**: Stripe integration for session payments
- **Advanced Analytics**: Detailed performance metrics
- **Mobile App**: React Native mobile application

### AI Improvements
- **Machine Learning**: Historical data training for better matches
- **Natural Language Processing**: Chatbot for student support
- **Predictive Analytics**: Session success prediction
- **Personalized Learning Paths**: Adaptive curriculum recommendations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ using Next.js, TypeScript, and AI-powered algorithms** # wyzant_alt
# wyzant_alt
