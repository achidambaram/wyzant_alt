'use client'

import { useState, useRef, useEffect } from 'react'
import { 
  UsersIcon, 
  ChatBubbleLeftRightIcon,
  RectangleGroupIcon,
  PaperAirplaneIcon,
  PencilIcon,
  BeakerIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  ShareIcon
} from '@heroicons/react/24/outline'

interface Participant {
  id: string
  name: string
  isVideoEnabled: boolean
  isAudioEnabled: boolean
  isScreenSharing: boolean
}

interface ChatMessage {
  id: number
  sender: string
  message: string
  timestamp: Date
}

interface MeetingSidebarProps {
  participants: Participant[]
  chatMessages: ChatMessage[]
  onSendMessage: (message: string) => void
  whiteboardData: any
  onWhiteboardUpdate: (data: any) => void
  isHost: boolean
}

type SidebarTab = 'participants' | 'chat' | 'whiteboard'

export default function MeetingSidebar({
  participants,
  chatMessages,
  onSendMessage,
  whiteboardData,
  onWhiteboardUpdate,
  isHost
}: MeetingSidebarProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('participants')
  const [chatInput, setChatInput] = useState('')
  
  // Whiteboard state
  const [isDrawing, setIsDrawing] = useState(false)
  const [brushSize, setBrushSize] = useState(2)
  const [brushColor, setBrushColor] = useState('#000000')
  const [isCollaborating, setIsCollaborating] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const contextRef = useRef<CanvasRenderingContext2D | null>(null)

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current
      canvas.width = 300
      canvas.height = 200
      
      const context = canvas.getContext('2d')
      if (context) {
        context.lineCap = 'round'
        context.strokeStyle = brushColor
        context.lineWidth = brushSize
        contextRef.current = context
      }
    }
  }, [brushColor, brushSize])

  // Whiteboard functions
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!contextRef.current) return
    
    const rect = canvasRef.current!.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    contextRef.current.beginPath()
    contextRef.current.moveTo(x, y)
    setIsDrawing(true)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !contextRef.current) return
    
    const rect = canvasRef.current!.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    contextRef.current.lineTo(x, y)
    contextRef.current.stroke()
  }

  const stopDrawing = () => {
    setIsDrawing(false)
  }

  const clearCanvas = () => {
    if (contextRef.current && canvasRef.current) {
      contextRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
  }

  const downloadCanvas = () => {
    if (canvasRef.current) {
      const link = document.createElement('a')
      link.download = 'whiteboard.png'
      link.href = canvasRef.current.toDataURL()
      link.click()
    }
  }

  const updateBrushColor = (color: string) => {
    setBrushColor(color)
    if (contextRef.current) {
      contextRef.current.strokeStyle = color
    }
  }

  const updateBrushSize = (size: number) => {
    setBrushSize(size)
    if (contextRef.current) {
      contextRef.current.lineWidth = size
    }
  }

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      onSendMessage(chatInput.trim())
      setChatInput('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const renderParticipants = () => (
    <div className="p-4">
      <h3 className="text-lg font-semibold text-white mb-4">Participants ({participants.length})</h3>
      <div className="space-y-3">
        {participants.map((participant) => (
          <div key={participant.id} className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
              {participant.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="text-white font-medium">{participant.name}</p>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                {participant.isVideoEnabled && (
                  <span className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Video</span>
                  </span>
                )}
                {participant.isAudioEnabled && (
                  <span className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Audio</span>
                  </span>
                )}
                {participant.isScreenSharing && (
                  <span className="flex items-center space-x-1 text-blue-400">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Sharing</span>
                  </span>
                )}
              </div>
            </div>
            {participant.id === 'local' && (
              <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">You</span>
            )}
            {isHost && participant.id !== 'local' && (
              <button className="text-red-400 hover:text-red-300 text-sm">
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )

  const renderChat = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-lg font-semibold text-white">Chat</h3>
      </div>
      
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chatMessages.map((message) => (
          <div key={message.id} className="bg-gray-700 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-blue-400 font-medium text-sm">{message.sender}</span>
              <span className="text-gray-400 text-xs">
                {message.timestamp.toLocaleTimeString()}
              </span>
            </div>
            <p className="text-white text-sm">{message.message}</p>
          </div>
        ))}
        {chatMessages.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No messages yet</p>
            <p className="text-sm">Start the conversation!</p>
          </div>
        )}
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex space-x-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            className="bg-gray-600 hover:bg-gray-500 text-gray-300 p-2 rounded-lg transition-colors"
            title="Attach file"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          <button
            onClick={handleSendMessage}
            disabled={!chatInput.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white p-2 rounded-lg transition-colors"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="w-64 bg-white border-l border-gray-200 flex flex-col">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('participants')}
          className={`flex-1 py-2 px-3 text-xs font-medium transition-colors ${
            activeTab === 'participants'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <UsersIcon className="h-4 w-4 inline mr-1" />
          People
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2 px-3 text-xs font-medium transition-colors ${
            activeTab === 'chat'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <ChatBubbleLeftRightIcon className="h-4 w-4 inline mr-1" />
          Chat
        </button>
        <button
          onClick={() => setActiveTab('whiteboard')}
          className={`flex-1 py-2 px-3 text-xs font-medium transition-colors ${
            activeTab === 'whiteboard'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <RectangleGroupIcon className="h-4 w-4 inline mr-1" />
          Board
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'participants' && (
          <div className="p-3">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Participants ({participants.length})</h3>
            <div className="space-y-2">
              {participants.map((participant) => (
                <div key={participant.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {participant.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800 font-medium text-sm truncate">{participant.name}</p>
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      {participant.isVideoEnabled && (
                        <span className="flex items-center space-x-1">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                          <span>Video</span>
                        </span>
                      )}
                      {participant.isAudioEnabled && (
                        <span className="flex items-center space-x-1">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                          <span>Audio</span>
                        </span>
                      )}
                      {participant.isScreenSharing && (
                        <span className="flex items-center space-x-1 text-blue-600">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                          <span>Sharing</span>
                        </span>
                      )}
                    </div>
                  </div>
                  {participant.id === 'local' && (
                    <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded">You</span>
                  )}
                  {isHost && participant.id !== 'local' && (
                    <button className="text-red-500 hover:text-red-600 text-xs">
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {activeTab === 'chat' && (
          <div className="flex flex-col h-full">
            <div className="p-3 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-800">Chat</h3>
            </div>
            
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {chatMessages.map((message) => (
                <div key={message.id} className="bg-gray-50 rounded-lg p-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-blue-600 font-medium text-xs">{message.sender}</span>
                    <span className="text-gray-500 text-xs">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-gray-800 text-xs">{message.message}</p>
                </div>
              ))}
              {chatMessages.length === 0 && (
                <div className="text-center text-gray-400 py-6">
                  <ChatBubbleLeftRightIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">No messages yet</p>
                  <p className="text-xs">Start the conversation!</p>
                </div>
              )}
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
                  className="flex-1 bg-gray-50 text-gray-800 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  className="bg-gray-200 hover:bg-gray-300 text-gray-600 p-1.5 rounded-lg transition-colors"
                  title="Attach file"
                >
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>
                <button
                  onClick={handleSendMessage}
                  disabled={!chatInput.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white p-1.5 rounded-lg transition-colors"
                >
                  <PaperAirplaneIcon className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'whiteboard' && (
          <div className="p-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-800">Whiteboard</h3>
              <button
                onClick={() => setIsCollaborating(!isCollaborating)}
                className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                  isCollaborating 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <ShareIcon className="h-3 w-3 inline mr-1" />
                {isCollaborating ? 'On' : 'Off'}
              </button>
            </div>
            
            {/* Drawing Tools */}
            <div className="flex items-center space-x-1 mb-2">
              <button
                onClick={() => updateBrushSize(2)}
                className={`p-1.5 rounded ${brushSize === 2 ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <PencilIcon className="h-3 w-3 text-gray-700" />
              </button>
              <button
                onClick={() => updateBrushSize(5)}
                className={`p-1.5 rounded ${brushSize === 5 ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <BeakerIcon className="h-3 w-3 text-gray-700" />
              </button>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => updateBrushColor(e.target.value)}
                className="w-6 h-6 rounded border-0 cursor-pointer"
              />
              <button
                onClick={clearCanvas}
                className="p-1.5 rounded bg-red-500 hover:bg-red-600 transition-colors"
                title="Clear canvas"
              >
                <TrashIcon className="h-3 w-3 text-white" />
              </button>
              <button
                onClick={downloadCanvas}
                className="p-1.5 rounded bg-green-500 hover:bg-green-600 transition-colors"
                title="Download canvas"
              >
                <ArrowDownTrayIcon className="h-3 w-3 text-white" />
              </button>
            </div>

            {/* Canvas */}
            <div className="bg-white rounded-lg p-1 border border-gray-200">
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="border border-gray-200 rounded cursor-crosshair w-full"
                style={{ touchAction: 'none' }}
              />
            </div>

            {isCollaborating && (
              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-center">
                <p className="text-green-700 text-xs">
                  ✨ Real-time collaboration enabled
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
} 