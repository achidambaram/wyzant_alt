# EduMatch Video Meeting Portal

A comprehensive video meeting solution for tutors and students, built with Next.js, WebRTC, and modern web technologies.

## 🚀 Features

### Core Video Meeting Features
- **High-quality video and audio** - Real-time communication using WebRTC
- **Screen sharing** - Share your screen with participants
- **Participant management** - View and manage meeting participants
- **Real-time chat** - Built-in messaging system during meetings
- **Meeting recording** - Host-only recording capability
- **Responsive design** - Works on desktop and mobile devices

### Shared Dashboard Features
- **Collaborative notes** - Take and share notes during sessions
- **Task management** - Create and track learning tasks
- **Built-in calculator** - Quick calculations during math sessions
- **Resource sharing** - Upload and share educational materials (coming soon)

### Meeting Management
- **Create meetings** - Generate unique meeting IDs
- **Join meetings** - Enter existing meeting IDs
- **Meeting history** - Track past sessions
- **Role-based access** - Different permissions for tutors and students

## 🛠️ Technology Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Heroicons
- **Authentication**: NextAuth.js
- **Database**: Prisma with PostgreSQL
- **Video**: WebRTC (MediaDevices API)
- **Real-time**: WebSocket (planned for future)

## 📱 How to Use

### For Tutors (Hosts)

1. **Create a Meeting**
   - Navigate to `/meeting`
   - Click "Create Meeting"
   - Enter meeting subject and duration
   - Click "Create & Join Meeting"

2. **During the Meeting**
   - Use video/audio controls to manage your stream
   - Share your screen when needed
   - Access the shared dashboard for collaborative tools
   - Record the session (optional)
   - Manage participants

3. **Shared Dashboard**
   - Take notes during the session
   - Create learning tasks
   - Use the calculator for math problems
   - Share resources with students

### For Students (Participants)

1. **Join a Meeting**
   - Get the meeting ID from your tutor
   - Navigate to `/meeting`
   - Enter the meeting ID
   - Click "Join Meeting"

2. **During the Meeting**
   - Enable/disable your camera and microphone
   - Participate in chat discussions
   - View shared content and resources
   - Collaborate on the shared dashboard

## 🔧 Setup and Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL database

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd wyzant_alt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   # Fill in your database and auth configuration
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Main app: http://localhost:3000
   - Meetings: http://localhost:3000/meeting

## 🎯 Key Components

### VideoMeeting Component
- Handles video/audio streams
- Manages participant connections
- Provides media controls

### MeetingSidebar Component
- Participant list
- Real-time chat
- Whiteboard (coming soon)

### MeetingControls Component
- Screen sharing
- Recording controls
- Call management

### SharedDashboard Component
- Collaborative notes
- Task management
- Built-in calculator
- Resource sharing

## 🔒 Security Features

- **Authentication required** - Users must sign in to access meetings
- **Role-based permissions** - Different access levels for tutors and students
- **Secure meeting IDs** - Randomly generated, unique identifiers
- **Media permissions** - Browser-level security for camera/microphone access

## 🚧 Current Limitations & Future Enhancements

### Current Limitations
- WebRTC peer-to-peer connections are simulated (no actual remote video)
- No persistent storage for meeting data
- Limited to local development

### Planned Enhancements
- **Real WebRTC implementation** - Actual peer-to-peer video calls
- **WebSocket integration** - Real-time updates across participants
- **Meeting persistence** - Save meeting data to database
- **File uploads** - Share documents and images
- **Whiteboard drawing** - Collaborative drawing tools
- **Meeting scheduling** - Calendar integration
- **Analytics** - Track session metrics and progress

## 🐛 Troubleshooting

### Common Issues

1. **Camera/Microphone not working**
   - Check browser permissions
   - Ensure HTTPS (required for media access)
   - Try refreshing the page

2. **Meeting won't load**
   - Check authentication status
   - Verify meeting ID format
   - Check browser console for errors

3. **Video quality issues**
   - Check internet connection
   - Reduce browser tab usage
   - Close other applications using camera

### Browser Compatibility
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📚 API Endpoints

### Meetings API
- `GET /api/meetings` - Fetch user's meetings
- `POST /api/meetings` - Create new meeting

### Authentication API
- `GET /api/auth/signin` - Sign in page
- `POST /api/auth/signup` - User registration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting section

---

**Note**: This is a development version. For production use, additional security measures, error handling, and testing should be implemented. 