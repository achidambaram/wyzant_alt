'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { 
  VideoCameraIcon, 
  VideoCameraSlashIcon,
  MicrophoneIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon
} from '@heroicons/react/24/outline'

interface Participant {
  id: string
  name: string
  isVideoEnabled: boolean
  isAudioEnabled: boolean
  isScreenSharing: boolean
  stream?: MediaStream
  peerConnection?: RTCPeerConnection
}

interface VideoMeetingProps {
  roomId: string
  isHost: boolean
  onParticipantsChange: (participants: Participant[]) => void
  isScreenSharing: boolean
  screenShareStream?: MediaStream | null
}

export default function VideoMeeting({
  roomId,
  isHost,
  onParticipantsChange,
  isScreenSharing,
  screenShareStream
}: VideoMeetingProps) {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isAudioOutputEnabled, setIsAudioOutputEnabled] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())
  const localStreamRef = useRef<MediaStream | null>(null)

  // WebRTC configuration
  const rtcConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  }

  useEffect(() => {
    initializeMedia()
    return () => {
      cleanupMedia()
    }
  }, [])

  useEffect(() => {
    onParticipantsChange(participants)
  }, [participants, onParticipantsChange])

  const cleanupMedia = () => {
    // Stop all tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop())
    }
    
    // Close all peer connections
    peerConnectionsRef.current.forEach(connection => {
      connection.close()
    })
    peerConnectionsRef.current.clear()
  }

  const initializeMedia = async () => {
    try {
      setIsConnecting(true)
      setError(null)
      
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })
      
      setLocalStream(stream)
      localStreamRef.current = stream
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      // Add local participant
      const localParticipant: Participant = {
        id: 'local',
        name: 'You',
        isVideoEnabled: true,
        isAudioEnabled: true,
        isScreenSharing: false,
        stream
      }

      setParticipants([localParticipant])

      // In a real implementation, you would connect to other participants via signaling server
      // For now, we'll simulate a remote participant connection
      simulateRemoteParticipant(stream)

    } catch (err) {
      setError('Failed to access camera/microphone. Please check permissions.')
      console.error('Media access error:', err)
    } finally {
      setIsConnecting(false)
    }
  }

  const simulateRemoteParticipant = (localStream: MediaStream) => {
    // Simulate remote participant joining after a delay
    setTimeout(() => {
      const remoteParticipant: Participant = {
        id: 'remote',
        name: isHost ? 'Student' : 'Tutor',
        isVideoEnabled: true,
        isAudioEnabled: true,
        isScreenSharing: false
      }
      
      setParticipants(prev => [...prev, remoteParticipant])
      
      // Simulate receiving remote stream (in real app, this would come from WebRTC)
      simulateRemoteStream()
    }, 2000)
  }

  const simulateRemoteStream = async () => {
    try {
      // Create a mock remote stream for demonstration
      // In a real app, this would be the actual remote participant's stream
      const mockStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      })
      
      // Mute the mock stream to avoid feedback
      mockStream.getAudioTracks().forEach(track => {
        track.enabled = false
      })
      
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = mockStream
      }
      
      // Update remote participant with stream
      setParticipants(prev => 
        prev.map(p => 
          p.id === 'remote' 
            ? { ...p, stream: mockStream }
            : p
        )
      )
      
    } catch (err) {
      console.error('Failed to create mock remote stream:', err)
    }
  }

  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsVideoEnabled(videoTrack.enabled)
        
        setParticipants(prev => 
          prev.map(p => 
            p.id === 'local' 
              ? { ...p, isVideoEnabled: videoTrack.enabled }
              : p
          )
        )
      }
    }
  }, [localStream])

  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsAudioEnabled(audioTrack.enabled)
        
        setParticipants(prev => 
          prev.map(p => 
            p.id === 'local' 
              ? { ...p, isAudioEnabled: audioTrack.enabled }
              : p
          )
        )
      }
    }
  }, [localStream])

  const toggleAudioOutput = useCallback(() => {
    setIsAudioOutputEnabled(!isAudioOutputEnabled)
    if (remoteVideoRef.current) {
      remoteVideoRef.current.muted = !isAudioOutputEnabled
    }
  }, [isAudioOutputEnabled])

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-white">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <p className="text-lg mb-2">{error}</p>
          <button 
            onClick={initializeMedia}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (isConnecting) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg">Connecting to meeting...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Video Grid */}
      <div className="flex-1 relative">
        {/* Main Video (Remote/Tutor) - Large */}
        <div className="relative bg-gray-800 rounded-lg overflow-hidden h-full">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            muted={!isAudioOutputEnabled}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
            {participants.find(p => p.id === 'remote')?.name || 'Connecting...'}
          </div>
          
          {/* Camera and Microphone Controls - Bottom Left */}
          <div className="absolute bottom-4 left-4 flex space-x-2">
            <button
              onClick={toggleVideo}
              className={`p-2 rounded-full transition-colors ${
                isVideoEnabled 
                  ? 'bg-black bg-opacity-50 hover:bg-opacity-70 text-white' 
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

            <button
              onClick={toggleAudio}
              className={`p-2 rounded-full transition-colors ${
                isAudioEnabled 
                  ? 'bg-black bg-opacity-50 hover:bg-opacity-70 text-white' 
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
              title={isAudioEnabled ? 'Mute microphone' : 'Unmute microphone'}
            >
              {isAudioEnabled ? (
                <MicrophoneIcon className="h-4 w-4" />
              ) : (
                <div className="relative">
                  <MicrophoneIcon className="h-4 w-4 text-white" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-5 h-0.5 bg-white transform rotate-45 origin-center"></div>
                  </div>
                </div>
              )}
            </button>
          </div>
          
          {!participants.find(p => p.id === 'remote')?.isVideoEnabled && (
            <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
              <VideoCameraSlashIcon className="h-16 w-16 text-gray-400" />
            </div>
          )}
        </div>

        {/* Local Video (Small inset) - Bottom Right */}
        <div className="absolute bottom-4 right-4 w-32 h-24 bg-gray-800 rounded-lg overflow-hidden border-2 border-white shadow-lg">
          {/* Screen Share Overlay (when active) */}
          {isScreenSharing && screenShareStream && (
            <div className="absolute inset-0 z-10 bg-black">
              <video
                autoPlay
                playsInline
                className="w-full h-full object-contain"
                ref={(video) => {
                  if (video) {
                    video.srcObject = screenShareStream
                  }
                }}
              />
              <div className="absolute top-1 right-1 bg-blue-600 text-white px-1 py-0.5 rounded text-xs font-medium">
                🖥️
              </div>
            </div>
          )}
          
          {/* Local Video (behind screen share when active) */}
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white px-1 py-0.5 rounded text-xs">
            {participants.find(p => p.id === 'local')?.name || 'You'}
          </div>
          {!isVideoEnabled && (
            <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
              <VideoCameraSlashIcon className="h-6 w-6 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* Additional Controls - Bottom Center */}
      <div className="flex justify-center space-x-2 mt-4">
        <button
          onClick={toggleAudioOutput}
          className={`p-2 rounded-full ${
            isAudioOutputEnabled 
              ? 'bg-gray-600 hover:bg-gray-700 text-white' 
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
          title={isAudioOutputEnabled ? 'Mute speakers' : 'Unmute speakers'}
        >
          {isAudioOutputEnabled ? (
            <SpeakerWaveIcon className="h-5 w-5" />
          ) : (
            <SpeakerXMarkIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Participant Status */}
      <div className="mt-3 text-center text-gray-500 text-xs">
        {participants.length} participant{participants.length !== 1 ? 's' : ''} in meeting
      </div>
    </div>
  )
} 