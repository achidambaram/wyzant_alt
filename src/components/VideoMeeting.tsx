'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { 
  VideoCameraIcon, 
  VideoCameraSlashIcon,
  MicrophoneIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  PlayIcon
} from '@heroicons/react/24/outline'
import { webrtcService, WebRTCPeer } from '@/lib/webrtc'
import { websocketService } from '@/lib/websocket'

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
  const [remoteParticipants, setRemoteParticipants] = useState<Participant[]>([])
  const [meetingStarted, setMeetingStarted] = useState(false)
  const [waitingForHost, setWaitingForHost] = useState(false)
  
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const localStreamRef = useRef<MediaStream | null>(null)

  // Only initialize media when meeting is started
  useEffect(() => {
    if (meetingStarted) {
      initializeMedia()
    }
    return () => {
      if (meetingStarted) {
        cleanupMedia()
      }
    }
  }, [meetingStarted])

  // For test rooms, auto-start the meeting
  useEffect(() => {
    if (roomId && (roomId.startsWith('test-room-') || roomId.startsWith('session-'))) {
      console.log('Test room detected, auto-starting meeting')
      setMeetingStarted(true)
      setWaitingForHost(false)
    }
  }, [roomId])

  // Listen for meeting start events from host
  useEffect(() => {
    const handleMeetingStarted = (data: any) => {
      console.log('Meeting started by host:', data)
      setMeetingStarted(true)
      setWaitingForHost(false)
    }

    const handleMeetingEnded = (data: any) => {
      console.log('Meeting ended by host:', data)
      setMeetingStarted(false)
      setWaitingForHost(false)
      cleanupMedia()
    }

    // Subscribe to meeting events
    websocketService.on('meeting-started', handleMeetingStarted)
    websocketService.on('meeting-ended', handleMeetingEnded)

    return () => {
      websocketService.off('meeting-started', handleMeetingStarted)
      websocketService.off('meeting-ended', handleMeetingEnded)
    }
  }, [])

  // Listen for video/audio state changes from other participants
  useEffect(() => {
    const handleVideoStateChange = (data: any) => {
      if (data.userId !== 'local') {
        console.log('Received video state change:', data)
        
        // Update remote participant's video state
        setRemoteParticipants(prev => 
          prev.map(p => 
            p.id === data.userId 
              ? { ...p, isVideoEnabled: data.isVideoEnabled }
              : p
          )
        )

        // Update WebRTC peer state
        webrtcService.updatePeerState(data.userId, { isVideoEnabled: data.isVideoEnabled })
      }
    }

    const handleAudioStateChange = (data: any) => {
      if (data.userId !== 'local') {
        console.log('Received audio state change:', data)
        
        // Update remote participant's audio state
        setRemoteParticipants(prev => 
          prev.map(p => 
            p.id === data.userId 
              ? { ...p, isAudioEnabled: data.isAudioEnabled }
              : p
          )
        )

        // Update WebRTC peer state
        webrtcService.updatePeerState(data.userId, { isAudioEnabled: data.isAudioEnabled })
      }
    }

    const handleParticipantJoined = (data: any) => {
      console.log('Participant joined:', data)
      const newParticipant: Participant = {
        id: data.userId,
        name: data.userId === 'Tutor' ? 'Tutor' : 'Student',
        isVideoEnabled: true,
        isAudioEnabled: true,
        isScreenSharing: false
      }
      
      setRemoteParticipants(prev => [...prev, newParticipant])
      
      // Create WebRTC peer connection
      webrtcService.createPeerConnection(data.userId, newParticipant.name)
    }

    const handleParticipantLeft = (data: any) => {
      console.log('Participant left:', data)
      setRemoteParticipants(prev => prev.filter(p => p.id !== data.userId))
      webrtcService.removePeer(data.userId)
    }

    // Subscribe to state changes
    websocketService.on('video-state', handleVideoStateChange)
    websocketService.on('audio-state', handleAudioStateChange)
    websocketService.on('participant-joined', handleParticipantJoined)
    websocketService.on('participant-left', handleParticipantLeft)

    return () => {
      websocketService.off('video-state', handleVideoStateChange)
      websocketService.off('audio-state', handleAudioStateChange)
      websocketService.off('participant-joined', handleParticipantJoined)
      websocketService.off('participant-left', handleParticipantLeft)
    }
  }, [])

  // Listen for WebRTC peer state changes
  useEffect(() => {
    const handlePeerStateChange = (peerId: string, state: { isVideoEnabled: boolean; isAudioEnabled: boolean }) => {
      console.log('Peer state changed:', peerId, state)
      
      setRemoteParticipants(prev => 
        prev.map(p => 
          p.id === peerId 
            ? { ...p, isVideoEnabled: state.isVideoEnabled, isAudioEnabled: state.isAudioEnabled }
            : p
        )
      )
    }

    webrtcService.onPeerStateChange(handlePeerStateChange)

    return () => {
      // Note: webrtcService doesn't have an 'off' method for peer state changes
      // This is a limitation of the current implementation
    }
  }, [])

  useEffect(() => {
    onParticipantsChange([...participants, ...remoteParticipants])
  }, [participants, remoteParticipants, onParticipantsChange])

  const cleanupMedia = () => {
    webrtcService.cleanup()
  }

  const startMeeting = async () => {
    if (isHost) {
      setMeetingStarted(true)
      // Notify other participants that meeting has started
      websocketService.send({
        type: 'meeting-started',
        roomId,
        userId: 'host',
        data: { timestamp: Date.now() },
        timestamp: Date.now()
      })
    }
  }

  const endMeeting = () => {
    if (isHost) {
      setMeetingStarted(false)
      cleanupMedia()
      // Notify other participants that meeting has ended
      websocketService.send({
        type: 'meeting-ended',
        roomId,
        userId: 'host',
        data: { timestamp: Date.now() },
        timestamp: Date.now()
      })
    }
  }

  const initializeMedia = async () => {
    try {
      setIsConnecting(true)
      setError(null)
      
      console.log('Initializing media...')
      
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera and microphone access is not supported in this browser. Please use a modern browser like Chrome, Firefox, or Edge.')
      }
      
      // Initialize WebRTC service and get local stream
      const stream = await webrtcService.initializeLocalStream()
      
      console.log('Media stream obtained:', stream)
      console.log('Video tracks:', stream.getVideoTracks())
      console.log('Audio tracks:', stream.getAudioTracks())
      
      setLocalStream(stream)
      localStreamRef.current = stream
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
        console.log('Local video element connected to stream')
      } else {
        console.warn('Local video ref is not available')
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

      // Set up WebRTC event handlers
      webrtcService.onTrack((peerId, stream) => {
        console.log('Received track from peer:', peerId, stream)
        
        // Update remote participant with stream
        setRemoteParticipants(prev => 
          prev.map(p => 
            p.id === peerId 
              ? { ...p, stream }
              : p
          )
        )

        // Set remote video if this is the first remote stream
        if (remoteVideoRef.current && !remoteVideoRef.current.srcObject) {
          remoteVideoRef.current.srcObject = stream
        }
      })

      webrtcService.onPeerDisconnected((peerId) => {
        console.log('Peer disconnected:', peerId)
        setRemoteParticipants(prev => prev.filter(p => p.id !== peerId))
      })

      webrtcService.onPeerStateChange((peerId, state) => {
        console.log('Peer state changed:', peerId, state)
        setRemoteParticipants(prev => 
          prev.map(p => 
            p.id === peerId 
              ? { ...p, ...state }
              : p
          )
        )
      })

      console.log('Media initialization completed successfully')
    } catch (err) {
      console.error('Failed to initialize media:', err)
      
      let errorMessage = 'Failed to access camera and microphone'
      
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          errorMessage = 'Camera and microphone access was denied. Please allow access and try again.'
        } else if (err.name === 'NotFoundError') {
          errorMessage = 'No camera or microphone found. Please check your devices.'
        } else if (err.name === 'NotSupportedError') {
          errorMessage = 'Camera and microphone access is not supported in this browser.'
        } else if (err.name === 'NotReadableError') {
          errorMessage = 'Camera or microphone is already in use by another application.'
        } else {
          errorMessage = err.message
        }
      }
      
      setError(errorMessage)
    } finally {
      setIsConnecting(false)
    }
  }

  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsVideoEnabled(videoTrack.enabled)
        
        // Update local participant state
        setParticipants(prev => 
          prev.map(p => 
            p.id === 'local' 
              ? { ...p, isVideoEnabled: videoTrack.enabled }
              : p
          )
        )

        // Update WebRTC service
        webrtcService.updateLocalStreamTracks(videoTrack.enabled, isAudioEnabled)

        // Sync video state with other participants
        websocketService.sendVideoState({
          roomId,
          userId: 'local',
          isVideoEnabled: videoTrack.enabled,
          timestamp: Date.now()
        })
      }
    }
  }, [localStream, roomId, isAudioEnabled])

  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsAudioEnabled(audioTrack.enabled)
        
        // Update local participant state
        setParticipants(prev => 
          prev.map(p => 
            p.id === 'local' 
              ? { ...p, isAudioEnabled: audioTrack.enabled }
              : p
          )
        )

        // Update WebRTC service
        webrtcService.updateLocalStreamTracks(isVideoEnabled, audioTrack.enabled)

        // Sync audio state with other participants
        websocketService.sendAudioState({
          roomId,
          userId: 'local',
          isAudioEnabled: audioTrack.enabled,
          timestamp: Date.now()
        })
      }
    }
  }, [localStream, roomId, isVideoEnabled])

  const toggleAudioOutput = useCallback(() => {
    setIsAudioOutputEnabled(!isAudioOutputEnabled)
    if (remoteVideoRef.current) {
      remoteVideoRef.current.muted = !isAudioOutputEnabled
    }
  }, [isAudioOutputEnabled])

  // Show start meeting button for hosts
  if (isHost && !meetingStarted) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-white">
          <div className="text-blue-500 text-6xl mb-4">🎥</div>
          <h3 className="text-xl font-semibold mb-2">Start Your Meeting</h3>
          <p className="text-gray-300 mb-6">Click the button below to begin the video call</p>
          <button 
            onClick={startMeeting}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 mx-auto transition-colors"
          >
            <PlayIcon className="h-5 w-5" />
            <span>Start Meeting</span>
          </button>
        </div>
      </div>
    )
  }

  // Show waiting message for non-hosts
  if (!isHost && !meetingStarted) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-white">
          <div className="text-gray-400 text-6xl mb-4">⏳</div>
          <h3 className="text-xl font-semibold mb-2">Waiting for Host</h3>
          <p className="text-gray-300">The meeting will begin when the host starts the call</p>
        </div>
      </div>
    )
  }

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

  // Get the first remote participant for display
  const firstRemoteParticipant = remoteParticipants[0]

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
            {firstRemoteParticipant?.name || 'Connecting...'}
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
          
          {/* Show video disabled indicator for remote participant */}
          {firstRemoteParticipant && !firstRemoteParticipant.isVideoEnabled && (
            <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
              <VideoCameraSlashIcon className="h-16 w-16 text-gray-400" />
              <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
                {firstRemoteParticipant.name} (Camera Off)
              </div>
            </div>
          )}

          {/* Show audio disabled indicator for remote participant */}
          {firstRemoteParticipant && !firstRemoteParticipant.isAudioEnabled && (
            <div className="absolute top-4 right-4 bg-red-600 text-white px-2 py-1 rounded-lg text-xs">
              🔇 {firstRemoteParticipant.name} (Muted)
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
            onLoadedMetadata={() => console.log('Local video metadata loaded')}
            onCanPlay={() => console.log('Local video can play')}
            onError={(e) => console.error('Local video error:', e)}
          />
          
          {/* Debug info */}
          {process.env.NODE_ENV === 'development' && (
            <div className="absolute top-2 left-2 bg-black bg-opacity-75 text-white text-xs p-2 rounded">
              <div>Stream: {localStream ? 'Connected' : 'Not connected'}</div>
              <div>Video tracks: {localStream?.getVideoTracks().length || 0}</div>
              <div>Audio tracks: {localStream?.getAudioTracks().length || 0}</div>
              <div>Video enabled: {isVideoEnabled ? 'Yes' : 'No'}</div>
              <div>Audio enabled: {isAudioEnabled ? 'Yes' : 'No'}</div>
            </div>
          )}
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
        {participants.length + remoteParticipants.length} participant{(participants.length + remoteParticipants.length) !== 1 ? 's' : ''} in meeting
      </div>

      {/* Connection Status */}
      <div className="mt-2 text-center text-xs">
        <span className={`inline-block px-2 py-1 rounded ${
          websocketService.isConnected() 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {websocketService.isConnected() ? '🟢 Connected' : '🔴 Disconnected'}
        </span>
      </div>
    </div>
  )
} 