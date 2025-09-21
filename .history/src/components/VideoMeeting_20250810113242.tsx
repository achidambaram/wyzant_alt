'use client'

import { useState, useEffect, useRef } from 'react'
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
  
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    initializeMedia()
    return () => {
      // Cleanup streams
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    onParticipantsChange(participants)
  }, [participants, onParticipantsChange])

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })
      
      setLocalStream(stream)
      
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

      // Simulate remote participant (in real app, this would come from WebRTC)
      setTimeout(() => {
        const remoteParticipant: Participant = {
          id: 'remote',
          name: isHost ? 'Student' : 'Tutor',
          isVideoEnabled: true,
          isAudioEnabled: true,
          isScreenSharing: false
        }
        setParticipants(prev => [...prev, remoteParticipant])
      }, 1000)

    } catch (err) {
      setError('Failed to access camera/microphone')
      console.error('Media access error:', err)
    }
  }

  const toggleVideo = () => {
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
  }

  const toggleAudio = () => {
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
  }

  const toggleAudioOutput = () => {
    setIsAudioOutputEnabled(!isAudioOutputEnabled)
    if (remoteVideoRef.current) {
      remoteVideoRef.current.muted = !isAudioOutputEnabled
    }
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
            {participants.find(p => p.id === 'remote')?.name || 'Tutor'}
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