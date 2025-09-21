'use client'

import { useState, useEffect } from 'react'
import { websocketService } from '@/lib/websocket'
import Whiteboard from '@/components/Whiteboard'

export default function TestRealtimePage() {
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('disconnected')
  const [messages, setMessages] = useState<string[]>([])
  const [testRoomId] = useState('test-room-' + Date.now())
  const [testUserId] = useState('user-' + Math.random().toString(36).substr(2, 9))

  useEffect(() => {
    // Connect to WebSocket
    websocketService.connect(testRoomId, testUserId)
    
    // Listen for connection status changes
    const checkConnection = setInterval(() => {
      const status = websocketService.getConnectionState()
      setConnectionStatus(status)
      setIsConnected(websocketService.isConnected())
    }, 1000)

    // Listen for messages
    const handleMessage = (data: any) => {
      setMessages(prev => [...prev, `Received: ${JSON.stringify(data)}`])
    }

    websocketService.on('whiteboard', handleMessage)
    websocketService.on('video-state', handleMessage)
    websocketService.on('audio-state', handleMessage)

    return () => {
      clearInterval(checkConnection)
      websocketService.disconnect()
    }
  }, [testRoomId, testUserId])

  const sendTestMessage = (type: 'whiteboard' | 'video-state' | 'audio-state') => {
    const message = {
      type,
      roomId: testRoomId,
      userId: testUserId,
      data: { message: `Test ${type} message`, timestamp: Date.now() },
      timestamp: Date.now()
    }

    websocketService.send(message)
    setMessages(prev => [...prev, `Sent: ${type}`])
  }

  const clearMessages = () => {
    setMessages([])
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Real-Time Synchronization Test
        </h1>

        {/* Connection Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Connection Status</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="font-medium">Status: </span>
              <span className={`px-2 py-1 rounded text-sm ${
                isConnected 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {connectionStatus}
              </span>
            </div>
            <div>
              <span className="font-medium">Room ID: </span>
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">{testRoomId}</code>
            </div>
            <div>
              <span className="font-medium">User ID: </span>
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">{testUserId}</code>
            </div>
            <div>
              <span className="font-medium">WebSocket URL: </span>
              <code className="bg-gray-100 px-2 py-1 rounded text-sm">ws://localhost:3001/ws</code>
            </div>
          </div>
        </div>

        {/* Test Controls */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Test Controls</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => sendTestMessage('whiteboard')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Send Whiteboard Test
            </button>
            <button
              onClick={() => sendTestMessage('video-state')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Send Video State Test
            </button>
            <button
              onClick={() => sendTestMessage('audio-state')}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Send Audio State Test
            </button>
            <button
              onClick={clearMessages}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Clear Messages
            </button>
          </div>
        </div>

        {/* Messages Log */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Messages Log</h2>
          <div className="bg-gray-100 rounded-lg p-4 h-64 overflow-y-auto">
            {messages.length === 0 ? (
              <p className="text-gray-500">No messages yet. Send a test message or wait for incoming messages.</p>
            ) : (
              messages.map((msg, index) => (
                <div key={index} className="text-sm font-mono mb-2 p-2 bg-white rounded border">
                  {msg}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Whiteboard Test */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Whiteboard Test</h2>
          <p className="text-gray-600 mb-4">
            Draw on this whiteboard to test real-time synchronization. Open this page in another browser window/tab to see the synchronization in action.
          </p>
          <div className="h-96 border rounded-lg">
            <Whiteboard roomId={testRoomId} userId={testUserId} />
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Testing Instructions:</h3>
          <ol className="list-decimal list-inside text-blue-800 space-y-1">
            <li>Open this page in two different browser windows/tabs</li>
            <li>Make sure both are connected (green status)</li>
            <li>Use the test controls to send messages</li>
            <li>Draw on the whiteboard in one window</li>
            <li>Watch the changes appear in the other window</li>
            <li>Check the messages log for real-time communication</li>
          </ol>
        </div>
      </div>
    </div>
  )
} 