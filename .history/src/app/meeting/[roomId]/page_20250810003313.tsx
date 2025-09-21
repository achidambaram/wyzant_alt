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
  const [activeView, setActiveView] = useState<'video' | 'fullBoard' | 'fullVideo'>('video')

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
    <div className="h-screen bg-white flex">
      {/* Left Panel - Document Editor/Content Area */}
      <div className="flex-1 flex flex-col border-r border-gray-200">
        {/* Document Editor Header */}
        <div className="bg-gray-50 border-b border-gray-200 p-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button className="p-2 hover:bg-gray-200 rounded">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </button>
              <button className="p-2 hover:bg-gray-200 rounded">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </button>
            </div>
            
            {/* Formatting Toolbar */}
            <div className="flex items-center space-x-2">
              <select className="border border-gray-300 rounded px-2 py-1 text-sm">
                <option>Arial</option>
                <option>Times New Roman</option>
                <option>Helvetica</option>
              </select>
              <select className="border border-gray-300 rounded px-2 py-1 text-sm">
                <option>18</option>
                <option>16</option>
                <option>14</option>
                <option>12</option>
              </select>
              <button className="p-2 hover:bg-gray-200 rounded">
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12h8M6 16h8M6 8h8" />
                </svg>
              </button>
              <button className="p-2 hover:bg-gray-200 rounded">
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </button>
              <button className="p-2 hover:bg-gray-200 rounded">
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Document Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Document Editor</h1>
            
            {/* Sample Document Content */}
            <div className="prose prose-lg max-w-none">
              <h2 className="text-2xl font-semibold text-blue-600 mb-4">Professional Experience</h2>
              
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">REDFORD & SONS</h3>
                <p className="text-gray-600 mb-2">Boston, MA</p>
                <p className="text-gray-700 mb-3">Administrative Assistant - September 2014 - Present</p>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  <li>Schedule meetings and appointments for executives</li>
                  <li>Train new administrative assistants</li>
                  <li>Develop new filing practices, saving $3,000/year</li>
                  <li>Maintain discretion with confidential information</li>
                  <li>Manage travel arrangements and expense reports</li>
                </ul>
              </div>
              
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">BRIGHT SPOT, LTD.</h3>
                <p className="text-gray-600 mb-2">Boston, MA</p>
                <p className="text-gray-700 mb-3">Administrative Assistant - September 2013 - September 2014</p>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  <li>Type and format documents and reports</li>
                  <li>Prepare and distribute correspondence</li>
                  <li>Handle incoming and outgoing mail</li>
                  <li>Manage office supplies and inventory</li>
                  <li>Greet visitors and direct them appropriately</li>
                  <li>Record and transcribe meeting minutes</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Video Call Interface */}
      <div className="w-96 flex flex-col border-l border-gray-200">
        {/* Video Call Header */}
        <div className="bg-gray-50 border-b border-gray-200 p-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Meeting Room: {roomId}</h2>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {participants.length} participants
              </span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
          
          {/* View Toggle Buttons */}
          <div className="flex mt-3 space-x-1">
            <button
              onClick={() => setActiveView('video')}
              className={`px-3 py-1 text-sm rounded ${
                activeView === 'video' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Video & Chat
            </button>
            <button
              onClick={() => setActiveView('fullBoard')}
              className={`px-3 py-1 text-sm rounded ${
                activeView === 'fullBoard' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Full Board
            </button>
            <button
              onClick={() => setActiveView('fullVideo')}
              className={`px-3 py-1 text-sm rounded ${
                activeView === 'fullVideo' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Full Video
            </button>
          </div>
        </div>

        {/* Video Area */}
        <div className="flex-1 p-4">
          {activeView === 'video' && (
            <VideoMeeting
              roomId={roomId as string}
              isHost={isHost}
              onParticipantsChange={setParticipants}
              isScreenSharing={isScreenSharing}
              screenShareStream={screenShareStream}
            />
          )}
          {activeView === 'fullBoard' && (
            <div className="h-full bg-gray-100 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">Whiteboard View</p>
            </div>
          )}
          {activeView === 'fullVideo' && (
            <div className="h-full bg-gray-100 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">Full Video View</p>
            </div>
          )}
        </div>

        {/* Meeting Controls */}
        <div className="bg-gray-50 border-t border-gray-200 p-4">
          <MeetingControls
            isHost={isHost}
            isScreenSharing={isScreenSharing}
            isRecording={isRecording}
            onScreenShare={handleScreenShare}
            onRecording={handleRecording}
          />
        </div>
      </div>

      {/* Sidebar for Chat/Whiteboard */}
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