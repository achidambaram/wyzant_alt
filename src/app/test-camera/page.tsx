'use client'

import { useState, useRef, useEffect } from 'react'

export default function TestCameraPage() {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const startCamera = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      console.log('Requesting camera access...')
      
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access not supported in this browser')
      }
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: true
      })
      
      console.log('Camera access granted:', mediaStream)
      console.log('Video tracks:', mediaStream.getVideoTracks())
      console.log('Audio tracks:', mediaStream.getAudioTracks())
      
      setStream(mediaStream)
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        console.log('Video element connected to stream')
      }
      
    } catch (err) {
      console.error('Camera access error:', err)
      
      let errorMessage = 'Failed to access camera'
      
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          errorMessage = 'Camera access was denied. Please allow camera access and try again.'
        } else if (err.name === 'NotFoundError') {
          errorMessage = 'No camera found. Please check your camera connection.'
        } else if (err.name === 'NotSupportedError') {
          errorMessage = 'Camera access is not supported in this browser.'
        } else if (err.name === 'NotReadableError') {
          errorMessage = 'Camera is already in use by another application.'
        } else {
          errorMessage = err.message
        }
      }
      
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
    }
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Camera Test</h1>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Camera Access</h2>
            <p className="text-gray-600 mb-4">
              This page helps debug camera access issues. Click "Start Camera" to test if your camera works.
            </p>
            
            <div className="flex space-x-4 mb-6">
              <button
                onClick={startCamera}
                disabled={isLoading || !!stream}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
              >
                {isLoading ? 'Starting...' : 'Start Camera'}
              </button>
              
              <button
                onClick={stopCamera}
                disabled={!stream}
                className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
              >
                Stop Camera
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <h3 className="text-red-800 font-medium mb-2">Error:</h3>
              <p className="text-red-700">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Camera Preview</h3>
              <div className="relative bg-gray-200 rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
                {stream ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                    onLoadedMetadata={() => console.log('Video metadata loaded')}
                    onCanPlay={() => console.log('Video can play')}
                    onError={(e) => console.error('Video error:', e)}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    No camera stream
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Debug Information</h3>
              <div className="bg-gray-100 rounded-lg p-4 space-y-2 text-sm">
                <div><strong>Stream Status:</strong> {stream ? 'Connected' : 'Not connected'}</div>
                <div><strong>Video Tracks:</strong> {stream?.getVideoTracks().length || 0}</div>
                <div><strong>Audio Tracks:</strong> {stream?.getAudioTracks().length || 0}</div>
                <div><strong>Browser:</strong> {navigator.userAgent.split(' ')[0]}</div>
                <div><strong>HTTPS:</strong> {window.location.protocol === 'https:' ? 'Yes' : 'No'}</div>
                <div><strong>getUserMedia Support:</strong> {navigator.mediaDevices?.getUserMedia ? 'Yes' : 'No'}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Troubleshooting Tips:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Make sure you're using HTTPS (required for camera access)</li>
              <li>• Check that your camera is not being used by another application</li>
              <li>• Try refreshing the page and allowing camera access when prompted</li>
              <li>• Check your browser's camera permissions in settings</li>
              <li>• Try using Chrome, Firefox, or Edge for best compatibility</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
