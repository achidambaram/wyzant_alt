'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import VideoMeeting from '@/components/VideoMeeting'
import MeetingControls from '@/components/MeetingControls'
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
  const [activeView, setActiveView] = useState<'video' | 'fullBoard' | 'fullVideo'>('video')
  const [sessionStartTime] = useState(Date.now())
  const [chatInput, setChatInput] = useState('')

  useEffect(() => {
    // Check if user is the host (tutor) or participant (student)
    if (session?.user) {
      // For now, assume the user is a host if they have a name
      // In a real app, this would come from the meeting details or user role
      setIsHost(true)
    }

    // Add some sample chat messages to match the image
    setChatMessages([
      {
        id: 1,
        sender: 'System',
        message: '6:28 PM',
        timestamp: new Date(Date.now() - 30 * 60 * 1000)
      },
      {
        id: 2,
        sender: 'System',
        message: 'Mac has left',
        timestamp: new Date(Date.now() - 15 * 60 * 1000)
      },
      {
        id: 3,
        sender: 'Tutor',
        message: 'I have two things to work on today',
        timestamp: new Date(Date.now() - 3 * 60 * 1000)
      }
    ])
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

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      handleChatMessage(chatInput.trim())
      setChatInput('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatSessionTime = () => {
    const elapsed = Date.now() - sessionStartTime
    const hours = Math.floor(elapsed / (1000 * 60 * 60))
    const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes} min`
  }

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-gray-900">Wyzant Online</h1>
          <div className="flex items-center space-x-2 text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium">{formatSessionTime()}</span>
          </div>
        </div>
        
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
          </svg>
          <span>Share Screen</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Document Editor/Content Area */}
        <div className="flex-1 flex border-r border-gray-200">
          {/* Left Sidebar - Mode Toggle Buttons */}
          <div className="w-16 bg-gray-800 flex flex-col items-center py-4 space-y-4">
            {/* Document Mode Button */}
            <button className="p-3 rounded-lg hover:bg-gray-700 transition-colors group">
              <svg className="w-6 h-6 text-gray-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
            
            {/* Text Editor Mode Button (Active) */}
            <button className="p-3 rounded-lg bg-blue-600 text-white transition-colors group">
              <span className="text-xl font-bold">A</span>
            </button>
            
            {/* Code Editor Mode Button */}
            <button className="p-3 rounded-lg hover:bg-gray-700 transition-colors group">
              <svg className="w-6 h-6 text-gray-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </button>
          </div>

          {/* Document Editor Content */}
          <div className="flex-1 flex flex-col">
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
                {/* Sample Document Content - Exact match to image */}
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
        </div>

        {/* Right Panel - Video Call Interface */}
        <div className="w-96 flex flex-col border-l border-gray-200">
          {/* Video Call Header */}
          <div className="bg-gray-50 border-b border-gray-200 p-3">
            {/* View Toggle Buttons */}
            <div className="flex space-x-1">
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
              <div className="h-full flex flex-col">
                {/* Main Video Area */}
                <div className="flex-1 bg-gray-800 rounded-lg overflow-hidden relative mb-4">
                  <video
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* Simulated video content - you can replace with actual video */}
                  <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="w-24 h-24 bg-gray-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium">Tutor Video</p>
                    </div>
                  </div>
                  
                  {/* Small inset video in bottom-right */}
                  <div className="absolute bottom-4 right-4 w-20 h-20 bg-gray-700 rounded-lg overflow-hidden">
                    <video
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {/* Simulated local video */}
                    <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                      <div className="text-center text-white">
                        <div className="w-8 h-8 bg-gray-500 rounded-full mx-auto mb-1 flex items-center justify-center">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <p className="text-xs">You</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-gray-50 rounded-lg">
                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {chatMessages.map((message) => (
                      <div key={message.id} className="bg-white rounded-lg p-2 shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-blue-600 font-medium text-xs">{message.sender}</span>
                          <span className="text-gray-500 text-xs">
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-gray-800 text-xs">{message.message}</p>
                      </div>
                    ))}
                  </div>

                  {/* Chat Input */}
                  <div className="p-3 border-t border-gray-200">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Start typing..."
                        className="flex-1 bg-white text-gray-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200"
                      />
                      <button className="p-2 text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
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
      </div>
    </div>
  )
} 