'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { websocketService } from '@/lib/websocket'

interface ScreenRecorderProps {
  roomId: string
  userId: string
  onRecordingComplete?: (recording: RecordingData) => void
}

interface RecordingData {
  id: string
  roomId: string
  userId: string
  startTime: number
  endTime: number
  duration: number
  blob: Blob
  url: string
  summary?: string
  transcript?: string
  keyMoments: KeyMoment[]
}

interface KeyMoment {
  timestamp: number
  description: string
  type: 'code_change' | 'whiteboard_draw' | 'text_input' | 'voice' | 'screen_share'
  data?: any
}

export default function ScreenRecorder({ roomId, userId, onRecordingComplete }: ScreenRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [recordings, setRecordings] = useState<RecordingData[]>([])
  const [currentRecording, setCurrentRecording] = useState<RecordingData | null>(null)
  const [showSummary, setShowSummary] = useState(false)
  const [aiSummary, setAiSummary] = useState('')
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)

  // Check if screen recording is supported
  const isScreenRecordingSupported = () => {
    return navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia
  }

  // Start screen recording
  const startRecording = async () => {
    try {
      if (!isScreenRecordingSupported()) {
        alert('Screen recording is not supported in this browser')
        return
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: true
      })

      streamRef.current = stream
      chunksRef.current = []
      startTimeRef.current = Date.now()

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      })

      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        const endTime = Date.now()
        const duration = endTime - startTimeRef.current

        const recording: RecordingData = {
          id: Date.now().toString(),
          roomId,
          userId,
          startTime: startTimeRef.current,
          endTime,
          duration,
          blob,
          url,
          keyMoments: []
        }

        setCurrentRecording(recording)
        setRecordings(prev => [...prev, recording])
        setIsRecording(false)
        setRecordingTime(0)

        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
        }

        // Generate AI summary
        generateAISummary(recording)

        if (onRecordingComplete) {
          onRecordingComplete(recording)
        }
      }

      mediaRecorder.start(1000) // Capture data every second
      setIsRecording(true)
      startTimer()

      // Notify other participants
      // websocketService.syncRecording({
      //   action: 'start',
      //   roomId,
      //   userId,
      //   timestamp: startTimeRef.current
      // })

    } catch (error) {
      console.error('Error starting screen recording:', error)
      alert('Failed to start screen recording')
    }
  }

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      stopTimer()
    }
  }

  // Pause/Resume recording
  const togglePause = () => {
    if (!mediaRecorderRef.current) return

    if (isPaused) {
      mediaRecorderRef.current.resume()
      setIsPaused(false)
      startTimer()
    } else {
      mediaRecorderRef.current.pause()
      setIsPaused(true)
      stopTimer()
    }
  }

  // Timer functions
  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1)
    }, 1000)
  }

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Generate AI summary
  const generateAISummary = async (recording: RecordingData) => {
    setIsGeneratingSummary(true)
    
    try {
      // In a real implementation, you would send the recording data to an AI service
      // For now, we'll simulate an AI-generated summary
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const summary = `Session Summary (${formatTime(recording.duration / 1000)}):
      
Key Activities:
• Screen recording started at ${new Date(recording.startTime).toLocaleTimeString()}
• Session duration: ${formatTime(recording.duration / 1000)}
• Room: ${recording.roomId}
• Participants: ${userId}

Content Overview:
• This session involved collaborative work in a virtual classroom environment
• Screen sharing and real-time collaboration tools were utilized
• The recording captures the entire session for future reference

Recommendations:
• Review key moments for learning purposes
• Share highlights with absent participants
• Use for creating tutorial content`

      setAiSummary(summary)
      
      // Update recording with summary
      const updatedRecording = { ...recording, summary }
      setCurrentRecording(updatedRecording)
      setRecordings(prev => prev.map(r => r.id === recording.id ? updatedRecording : r))

    } catch (error) {
      console.error('Error generating AI summary:', error)
      setAiSummary('Failed to generate AI summary')
    } finally {
      setIsGeneratingSummary(false)
    }
  }

  // Download recording
  const downloadRecording = (recording: RecordingData) => {
    const a = document.createElement('a')
    a.href = recording.url
    a.download = `recording-${recording.roomId}-${new Date(recording.startTime).toISOString().split('T')[0]}.webm`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  // Delete recording
  const deleteRecording = (recordingId: string) => {
    setRecordings(prev => prev.filter(r => r.id !== recordingId))
    if (currentRecording?.id === recordingId) {
      setCurrentRecording(null)
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isRecording) {
        stopRecording()
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
    }
  }, [isRecording])

  if (!isScreenRecordingSupported()) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-yellow-800">
          Screen recording is not supported in this browser. Please use Chrome, Firefox, or Edge.
        </p>
      </div>
    )
  }

  return (
    <div className="screen-recorder bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Screen Recorder</h3>
        <div className="flex items-center space-x-2">
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
            >
              <span className="w-3 h-3 bg-white rounded-full"></span>
              <span>Start Recording</span>
            </button>
          ) : (
            <>
              <button
                onClick={togglePause}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors flex items-center space-x-2"
              >
                {isPaused ? (
                  <>
                    <span className="w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-white"></span>
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <span className="w-2 h-6 bg-white"></span>
                    <span>Pause</span>
                  </>
                )}
              </button>
              <button
                onClick={stopRecording}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2"
              >
                <span className="w-3 h-3 bg-white rounded"></span>
                <span>Stop</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Recording Status */}
      {isRecording && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
              <span className="text-red-800 font-medium">
                Recording in progress...
              </span>
            </div>
            <div className="text-red-800 font-mono text-lg">
              {formatTime(recordingTime)}
            </div>
          </div>
          <div className="mt-2 text-sm text-red-700">
            {isPaused ? 'Recording paused' : 'Recording active'}
          </div>
        </div>
      )}

      {/* Current Recording */}
      {currentRecording && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Latest Recording</h4>
          <div className="flex items-center justify-between">
            <div className="text-sm text-blue-800">
              <p>Duration: {formatTime(currentRecording.duration / 1000)}</p>
              <p>Started: {new Date(currentRecording.startTime).toLocaleTimeString()}</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowSummary(!showSummary)}
                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              >
                {showSummary ? 'Hide' : 'Show'} Summary
              </button>
              <button
                onClick={() => downloadRecording(currentRecording)}
                className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
              >
                Download
              </button>
            </div>
          </div>

          {/* AI Summary */}
          {showSummary && (
            <div className="mt-3 p-3 bg-white rounded border">
              <h5 className="font-medium text-blue-900 mb-2">AI-Generated Summary</h5>
              {isGeneratingSummary ? (
                <div className="flex items-center space-x-2 text-blue-700">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700"></div>
                  <span>Generating summary...</span>
                </div>
              ) : (
                <pre className="text-sm text-blue-800 whitespace-pre-wrap">{aiSummary}</pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* Recordings List */}
      {recordings.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-900 mb-3">All Recordings</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {recordings.map(recording => (
              <div
                key={recording.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
              >
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    Session {recording.id.slice(-4)}
                  </div>
                  <div className="text-xs text-gray-600">
                    {formatTime(recording.duration / 1000)} • {new Date(recording.startTime).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => downloadRecording(recording)}
                    className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => deleteRecording(recording.id)}
                    className="px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">How to Use</h4>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• Click "Start Recording" to begin capturing your screen</li>
          <li>• Choose what to share: entire screen, application window, or browser tab</li>
          <li>• Use pause/resume to control recording flow</li>
          <li>• Stop recording when finished - AI will generate a summary</li>
          <li>• Download recordings for offline review or sharing</li>
        </ul>
      </div>
    </div>
  )
} 