'use client'

import { useState, useRef } from 'react'
import { 
  ComputerDesktopIcon,
  StopIcon,
  PlayIcon,
  PhoneIcon,
  PhoneXMarkIcon,
  CogIcon
} from '@heroicons/react/24/outline'

interface MeetingControlsProps {
  isHost: boolean
  isScreenSharing: boolean
  isRecording: boolean
  onScreenShare: (stream: MediaStream | null) => void
  onRecording: () => void
}

export default function MeetingControls({
  isHost,
  isScreenSharing,
  isRecording,
  onScreenShare,
  onRecording
}: MeetingControlsProps) {
  const [isPaused, setIsPaused] = useState(false)
  const [shareUrl, setShareUrl] = useState('')
  const [isCollaborating, setIsCollaborating] = useState(false)
  const mediaStreamRef = useRef<MediaStream | null>(null)

  const handleEndCall = () => {
    if (confirm('Are you sure you want to end this call?')) {
      // Stop any active screen sharing
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop())
        onScreenShare(null)
      }
      window.close()
    }
  }

  const startScreenShare = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'monitor'
        },
        audio: false
      })
      
      mediaStreamRef.current = mediaStream
      onScreenShare(mediaStream)
      
      // Generate share URL
      const url = `${window.location.origin}/meeting/share/${Date.now()}`
      setShareUrl(url)
      
      // Handle stream end
      mediaStream.getVideoTracks()[0].onended = () => {
        mediaStreamRef.current = null
        onScreenShare(null)
        setShareUrl('')
      }
      
    } catch (err) {
      console.error('Error starting screen share:', err)
      alert('Failed to start screen sharing. Please check your browser permissions.')
    }
  }

  const stopScreenShare = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop())
      mediaStreamRef.current = null
      onScreenShare(null)
      setShareUrl('')
    }
  }

  const toggleScreenShare = () => {
    if (isScreenSharing) {
      stopScreenShare()
    } else {
      startScreenShare()
    }
  }

  const togglePause = () => {
    if (mediaStreamRef.current) {
      const videoTrack = mediaStreamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        if (isPaused) {
          videoTrack.enabled = true
          setIsPaused(false)
        } else {
          videoTrack.enabled = false
          setIsPaused(true)
        }
      }
    }
  }

  const copyShareUrl = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl)
      alert('Share URL copied to clipboard!')
    }
  }

  return (
    <div className="flex items-center justify-center space-x-4">
      {/* Screen Share */}
      <button
        onClick={toggleScreenShare}
        className={`p-3 rounded-full transition-colors ${
          isScreenSharing 
            ? 'bg-blue-600 hover:bg-blue-700 text-white' 
            : 'bg-gray-600 hover:bg-gray-700 text-white'
        }`}
        title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
      >
        <ComputerDesktopIcon className="h-6 w-6" />
      </button>

      {/* Pause/Resume Screen Share */}
      {isScreenSharing && (
        <button
          onClick={togglePause}
          className={`p-3 rounded-full transition-colors ${
            isPaused 
              ? 'bg-yellow-600 hover:bg-yellow-700 text-white' 
              : 'bg-gray-600 hover:bg-gray-700 text-white'
          }`}
          title={isPaused ? 'Resume sharing' : 'Pause sharing'}
        >
          {isPaused ? (
            <PlayIcon className="h-6 w-6" />
          ) : (
            <StopIcon className="h-6 w-6" />
          )}
        </button>
      )}

      {/* Screen Share Settings */}
      {isScreenSharing && (
        <button
          onClick={() => setIsCollaborating(!isCollaborating)}
          className={`p-3 rounded-full transition-colors ${
            isCollaborating 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-gray-600 hover:bg-gray-700 text-white'
          }`}
          title="Toggle collaboration mode"
        >
          <CogIcon className="h-6 w-6" />
        </button>
      )}

      {/* Recording (Host only) */}
      {isHost && (
        <button
          onClick={onRecording}
          className={`p-3 rounded-full transition-colors ${
            isRecording 
              ? 'bg-red-600 hover:bg-red-700 text-white' 
              : 'bg-gray-600 hover:bg-gray-700 text-white'
          }`}
          title={isRecording ? 'Stop recording' : 'Start recording'}
        >
          {isRecording ? (
            <StopIcon className="h-6 w-6" />
          ) : (
            <PlayIcon className="h-6 w-6" />
          )}
        </button>
      )}

      {/* End Call */}
      <button
        onClick={handleEndCall}
        className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
        title="End call"
      >
        <PhoneXMarkIcon className="h-6 w-6" />
      </button>

      {/* Status Indicators */}
      <div className="flex items-center space-x-2 ml-4">
        {isScreenSharing && (
          <div className="flex items-center space-x-1 text-blue-400 text-sm">
            <ComputerDesktopIcon className="h-4 w-4" />
            <span>Screen sharing</span>
            {isPaused && <span className="text-yellow-400">(Paused)</span>}
          </div>
        )}
        {isRecording && (
          <div className="flex items-center space-x-1 text-red-400 text-sm">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span>Recording</span>
          </div>
        )}
        {isCollaborating && (
          <div className="flex items-center space-x-1 text-green-400 text-sm">
            <CogIcon className="h-4 w-4" />
            <span>Collaborating</span>
          </div>
        )}
      </div>

      {/* Share URL Display */}
      {shareUrl && (
        <div className="flex items-center space-x-2 ml-4 p-2 bg-gray-700 rounded-lg">
          <input
            type="text"
            value={shareUrl}
            readOnly
            className="bg-gray-600 text-white text-xs px-2 py-1 rounded border-0 w-48"
          />
          <button
            onClick={copyShareUrl}
            className="text-blue-400 hover:text-blue-300 text-xs px-2 py-1 rounded border border-blue-400 hover:border-blue-300 transition-colors"
          >
            Copy
          </button>
        </div>
      )}
    </div>
  )
} 