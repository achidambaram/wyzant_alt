'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeftIcon,
  ComputerDesktopIcon,
  PlayIcon,
  StopIcon,
  ShareIcon,
  CogIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline'

export default function ScreenSharePage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isSharing, setIsSharing] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [isCollaborating, setIsCollaborating] = useState(false)

  const startScreenShare = async () => {
    try {
      setError('')
      const mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: 'always',
          displaySurface: 'monitor'
        },
        audio: false
      })

      setStream(mediaStream)
      setIsSharing(true)
      setIsPaused(false)

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }

      // Generate a shareable URL (in a real app, this would be a unique session ID)
      setShareUrl(`${window.location.origin}/screenshare/viewer?session=${Date.now()}`)

    } catch (err) {
      console.error('Error starting screen share:', err)
      setError('Failed to start screen sharing. Please check your browser permissions.')
    }
  }

  const stopScreenShare = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    setIsSharing(false)
    setIsPaused(false)
    setShareUrl('')
    setError('')
  }

  const togglePause = () => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.enabled = !track.enabled
      })
      setIsPaused(!isPaused)
    }
  }

  const toggleCollaboration = () => {
    setIsCollaborating(!isCollaborating)
    // In a real app, this would enable real-time collaboration features
  }

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      // You could show a toast notification here
      console.log('Share URL copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy URL:', err)
    }
  }

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [stream])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </button>
              <div className="flex items-center space-x-2">
                <ComputerDesktopIcon className="h-6 w-6 text-primary-600" />
                <h1 className="text-xl font-semibold text-gray-900">Screen Sharing</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={toggleCollaboration}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isCollaborating 
                    ? 'bg-green-100 text-green-700 border border-green-300' 
                    : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                }`}
              >
                <ShareIcon className="h-4 w-4 inline mr-1" />
                {isCollaborating ? 'Collaborating' : 'Start Collaboration'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Screen Share Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Screen Preview</h2>
                
                {!isSharing ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 p-12 text-center">
                    <ComputerDesktopIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to share your screen</h3>
                    <p className="text-gray-600 mb-4">
                      Click the button below to start sharing your screen with others
                    </p>
                    <button
                      onClick={startScreenShare}
                      className="btn-primary"
                    >
                      <VideoCameraIcon className="h-5 w-5 inline mr-2" />
                      Start Screen Share
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        className="w-full h-auto rounded-lg border border-gray-300"
                      />
                      {isPaused && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                          <div className="text-white text-center">
                            <PlayIcon className="h-16 w-16 mx-auto mb-2" />
                            <p className="text-lg font-medium">Screen Share Paused</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Controls */}
                    <div className="flex items-center justify-center space-x-4">
                      <button
                        onClick={togglePause}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isPaused 
                            ? 'bg-green-600 text-white hover:bg-green-700' 
                            : 'bg-yellow-600 text-white hover:bg-yellow-700'
                        }`}
                      >
                        {isPaused ? (
                          <>
                            <PlayIcon className="h-4 w-4 inline mr-1" />
                            Resume
                          </>
                        ) : (
                          <>
                            <StopIcon className="h-4 w-4 inline mr-1" />
                            Pause
                          </>
                        )}
                      </button>
                      
                      <button
                        onClick={stopScreenShare}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                      >
                        <StopIcon className="h-4 w-4 inline mr-1" />
                        Stop Sharing
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800 text-sm">{error}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Share Settings */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Share Settings</h3>
              
              {isSharing && shareUrl ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Share URL
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={shareUrl}
                        readOnly
                        className="flex-1 input-field text-sm"
                      />
                      <button
                        onClick={copyShareUrl}
                        className="px-3 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      Share this URL with others to let them view your screen
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <CogIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Start screen sharing to see sharing options
                  </p>
                </div>
              )}
            </div>

            {/* Collaboration Status */}
            {isCollaborating && (
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-700 font-medium">
                    Collaboration active
                  </span>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Others can join and interact with your shared screen
                </p>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-blue-900 mb-2">How to use:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Click "Start Screen Share" to begin</li>
                <li>• Select the screen or application to share</li>
                <li>• Use pause/resume to control sharing</li>
                <li>• Share the URL with others to collaborate</li>
                <li>• Click "Stop Sharing" when finished</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 