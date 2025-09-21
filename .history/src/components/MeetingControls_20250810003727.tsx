'use client'

import { useState, useRef } from 'react'
import { 
  ComputerDesktopIcon,
  StopIcon,
  PlayIcon,
  PhoneIcon,
  PhoneXMarkIcon,
  CogIcon,
  VideoCameraIcon,
  VideoCameraSlashIcon,
  MicrophoneIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon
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
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isAudioOutputEnabled, setIsAudioOutputEnabled] = useState(true)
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

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled)
    // In a real app, this would control the actual video track
  }

  const toggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled)
    // In a real app, this would control the actual audio track
  }

  const toggleAudioOutput = () => {
    setIsAudioOutputEnabled(!isAudioOutputEnabled)
    // In a real app, this would control the actual audio output
  }

  const copyShareUrl = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl)
      alert('Share URL copied to clipboard!')
    }
  }

  return (
    <div className="flex items-center justify-center space-x-2">
      {/* Screen Share */}
      <button
        onClick={toggleScreenShare}
        className={`p-2 rounded-full transition-colors ${
          isScreenSharing 
            ? 'bg-blue-600 hover:bg-blue-700 text-white' 
            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
        }`}
        title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
      >
        <ComputerDesktopIcon className="h-4 w-4" />
      </button>

      {/* Pause/Resume Screen Share */}
      {isScreenSharing && (
        <button
          onClick={togglePause}
          className={`p-2 rounded-full transition-colors ${
            isPaused 
              ? 'bg-yellow-500 hover:bg-yellow-600 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
          title={isPaused ? 'Resume sharing' : 'Pause sharing'}
        >
          {isPaused ? (
            <PlayIcon className="h-4 w-4" />
          ) : (
            <StopIcon className="h-4 w-4" />
          )}
        </button>
      )}

      {/* Screen Share Settings */}
      {isScreenSharing && (
        <button
          onClick={() => setIsCollaborating(!isCollaborating)}
          className={`p-2 rounded-full transition-colors ${
            isCollaborating 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
          title="Toggle collaboration mode"
        >
          <CogIcon className="h-4 w-4" />
        </button>
      )}

      {/* Video Control */}
      <button
        onClick={toggleVideo}
        className={`p-2 rounded-full transition-colors ${
          isVideoEnabled 
            ? 'bg-gray-200 hover:bg-gray-300 text-gray-700' 
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
        title={isVideoEnabled ? 'Turn off video' : 'Turn on video'}
      >
        {isVideoEnabled ? (
          <VideoCameraIcon className="h-4 w-4" />
        ) : (
          <VideoCameraSlashIcon className="h-4 w-4" />
        )}
      </button>

      {/* Audio Control */}
      <button
        onClick={toggleAudio}
        className={`p-2 rounded-full transition-colors ${
          isAudioEnabled 
            ? 'bg-gray-200 hover:bg-gray-300 text-gray-700' 
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
        title={isAudioEnabled ? 'Mute microphone' : 'Unmute microphone'}
      >
        {isAudioEnabled ? (
          <MicrophoneIcon className="h-4 w-4" />
        ) : (
          <MicrophoneIcon className="h-4 w-4 text-red-500" />
        )}
      </button>

      {/* Audio Output Control */}
      <button
        onClick={toggleAudioOutput}
        className={`p-2 rounded-full transition-colors ${
          isAudioOutputEnabled 
            ? 'bg-gray-200 hover:bg-gray-300 text-gray-700' 
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
        title={isAudioOutputEnabled ? 'Mute speakers' : 'Unmute speakers'}
      >
        {isAudioOutputEnabled ? (
          <SpeakerWaveIcon className="h-4 w-4" />
        ) : (
          <SpeakerXMarkIcon className="h-4 w-4" />
        )}
      </button>

      {/* Recording (Host only) */}
      {isHost && (
        <button
          onClick={onRecording}
          className={`p-2 rounded-full transition-colors ${
            isRecording 
              ? 'bg-red-600 hover:bg-red-700 text-white' 
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }`}
          title={isRecording ? 'Stop recording' : 'Start recording'}
        >
          {isRecording ? (
            <StopIcon className="h-4 w-4" />
          ) : (
            <PlayIcon className="h-4 w-4" />
          )}
        </button>
      )}

      {/* End Call */}
      <button
        onClick={handleEndCall}
        className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
        title="End call"
      >
        <PhoneXMarkIcon className="h-4 w-4" />
      </button>

      {/* Status Indicators */}
      <div className="flex items-center space-x-2 ml-2">
        {isScreenSharing && (
          <div className="flex items-center space-x-1 text-blue-600 text-xs">
            <ComputerDesktopIcon className="h-3 w-3" />
            <span>Sharing</span>
            {isPaused && <span className="text-yellow-600">(Paused)</span>}
          </div>
        )}
        {isRecording && (
          <div className="flex items-center space-x-1 text-red-600 text-xs">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
            <span>Recording</span>
          </div>
        )}
        {isCollaborating && (
          <div className="flex items-center space-x-1 text-green-600 text-xs">
            <CogIcon className="h-3 w-3" />
            <span>Collaborating</span>
          </div>
        )}
      </div>

      {/* Share URL Display */}
      {shareUrl && (
        <div className="flex items-center space-x-2 ml-2 p-1.5 bg-gray-100 rounded-lg">
          <input
            type="text"
            value={shareUrl}
            readOnly
            className="bg-white text-gray-700 text-xs px-2 py-1 rounded border border-gray-200 w-32"
          />
          <button
            onClick={copyShareUrl}
            className="text-blue-600 hover:text-blue-700 text-xs px-2 py-1 rounded border border-blue-300 hover:border-blue-400 transition-colors"
          >
            Copy
          </button>
        </div>
      )}
    </div>
  )
} 