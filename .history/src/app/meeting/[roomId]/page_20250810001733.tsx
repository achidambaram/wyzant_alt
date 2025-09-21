'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import VideoMeeting from '@/components/VideoMeeting'
import MeetingSidebar from '@/components/MeetingSidebar'
import MeetingControls from '@/components/MeetingControls'
import SharedDashboard from '@/components/SharedDashboard'
import { useSession } from 'next-auth/react'

export default function MeetingRoom() {
  const { roomId } = useParams()
  const { data: session } = useSession()
  const [isHost, setIsHost] = useState(false)
  const [participants, setParticipants] = useState<any[]>([])
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [screenShareStream, setScreenShareStream] = useState<MediaStream | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [chatMessages, setChatMessages] = useState<any[]>([])
  const [whiteboardData, setWhiteboardData] = useState(null)
  const [showDashboard, setShowDashboard] = useState(false)

  useEffect(() => {
    // Check if user is the host (tutor) or participant (student)
    if (session?.user) {
      // For now, assume the user is a host if they have a name
      // In a real app, this would come from the meeting details or user role
      setIsHost(true)
    }
  }, [session])

  const handleScreenShare = (stream: MediaStream | null) => {
    setScreenShareStream(stream)
    setIsScreenSharing(!!stream)
  }

  const handleRecording = () => {
    setIsRecording(!isRecording)
  }

  const handleChatMessage = (message: string) => {
    setChatMessages(prev => [...prev, {
      id: Date.now(),
      sender: session?.user?.name || 'Unknown',
      message,
      timestamp: new Date()
    }])
  }

  return (
    <div className="h-screen bg-gray-900 flex">
      {/* Main Video Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gray-800 text-white p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">Meeting Room: {roomId}</h1>
              <p className="text-gray-400 text-sm">
                {isHost ? 'Hosting as Tutor' : 'Joined as Student'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-400">
                {participants.length} participants
              </span>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Video Grid */}
        <div className="flex-1 p-4">
          <VideoMeeting
            roomId={roomId as string}
            isHost={isHost}
            onParticipantsChange={setParticipants}
            isScreenSharing={isScreenSharing}
            screenShareStream={screenShareStream}
          />
        </div>

        {/* Meeting Controls */}
        <div className="bg-gray-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowDashboard(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              📊 Open Dashboard
            </button>
          </div>
          <MeetingControls
            isHost={isHost}
            isScreenSharing={isScreenSharing}
            isRecording={isRecording}
            onScreenShare={handleScreenShare}
            onRecording={handleRecording}
          />
        </div>
      </div>

      {/* Sidebar */}
      <MeetingSidebar
        participants={participants}
        chatMessages={chatMessages}
        onSendMessage={handleChatMessage}
        whiteboardData={whiteboardData}
        onWhiteboardUpdate={setWhiteboardData}
        isHost={isHost}
      />

      {/* Shared Dashboard Modal */}
      {showDashboard && (
        <SharedDashboard
          isHost={isHost}
          onClose={() => setShowDashboard(false)}
        />
      )}
    </div>
  )
} 