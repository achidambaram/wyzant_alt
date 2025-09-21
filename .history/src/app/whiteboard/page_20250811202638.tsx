'use client'

import Whiteboard from '@/components/Whiteboard'

export default function WhiteboardPage() {
  return (
    <div className="h-screen w-full">
      <Whiteboard 
        roomId="test-room-123" 
        userId="test-user-456" 
        userName="Test User"
      />
    </div>
  )
} 