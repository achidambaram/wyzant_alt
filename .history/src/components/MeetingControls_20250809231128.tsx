'use client'

import { 
  ComputerDesktopIcon,
  StopIcon,
  PlayIcon,
  PhoneIcon,
  PhoneXMarkIcon
} from '@heroicons/react/24/outline'

interface MeetingControlsProps {
  isHost: boolean
  isScreenSharing: boolean
  isRecording: boolean
  onScreenShare: () => void
  onRecording: () => void
}

export default function MeetingControls({
  isHost,
  isScreenSharing,
  isRecording,
  onScreenShare,
  onRecording
}: MeetingControlsProps) {
  const handleEndCall = () => {
    if (confirm('Are you sure you want to end this call?')) {
      window.close()
    }
  }

  return (
    <div className="flex items-center justify-center space-x-4">
      {/* Screen Share */}
      <button
        onClick={onScreenShare}
        className={`p-3 rounded-full transition-colors ${
          isScreenSharing 
            ? 'bg-blue-600 hover:bg-blue-700 text-white' 
            : 'bg-gray-600 hover:bg-gray-700 text-white'
        }`}
        title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
      >
        <ComputerDesktopIcon className="h-6 w-6" />
      </button>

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
          </div>
        )}
        {isRecording && (
          <div className="flex items-center space-x-1 text-red-400 text-sm">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span>Recording</span>
          </div>
        )}
      </div>
    </div>
  )
} 