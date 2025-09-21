'use client'

import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import MeetingControls from '@/components/MeetingControls';
import VideoMeeting from '@/components/VideoMeeting';
import Whiteboard from '@/components/Whiteboard';
import TextEditor from '@/components/TextEditor';
import CodeEditor from '@/components/CodeEditor';
import { websocketService } from '@/lib/websocket';
import { useRouter } from 'next/navigation';

export default function MeetingRoom() {
  const params = useParams();
  const roomId = params.roomId;
  const { data: session } = useSession();
  const router = useRouter();
  
  // Types
  interface ChatMessage {
    id: number;
    sender: string;
    message: string;
    files?: File[];
    timestamp: Date;
  }
  
  // Meeting state
  const [participants, setParticipants] = useState<string[]>(['Tutor', 'Student']);
  const [isHost, setIsHost] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [screenShareStream, setScreenShareStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [activeView, setActiveView] = useState('video');
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 1, sender: 'Mac', message: 'I have two things to work on today', timestamp: new Date(Date.now() - 1000 * 60 * 20) },
    { id: 2, sender: 'System', message: 'Mac has left', timestamp: new Date(Date.now() - 1000 * 60 * 18) },
  ]);
  const [chatInput, setChatInput] = useState('');
  
  // File sharing state
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Session timer
  const [sessionStartTime] = useState(Date.now());
  
  // Editor mode state
  const [editorMode, setEditorMode] = useState('text'); // 'whiteboard', 'text', 'code'
  const [drawingColor, setDrawingColor] = useState('#000000');
  const [drawingTool, setDrawingTool] = useState('pencil'); // 'pencil', 'highlighter'
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [whiteboardData, setWhiteboardData] = useState<string>('');
  
  // Text editor state
  const [textContent, setTextContent] = useState(`Professional Experience

REDFORD & SONS
Boston, MA
Administrative Assistant - September 2014 - Present
• Schedule meetings and appointments for executives
• Train new administrative assistants
• Develop new filing practices, saving $3,000/year
• Maintain discretion with confidential information
• Manage travel arrangements and expense reports

BRIGHT SPOT, LTD.
Boston, MA
Administrative Assistant - September 2013 - September 2014
• Type and format documents and reports
• Prepare and distribute correspondence
• Handle incoming and outgoing mail
• Manage office supplies and inventory
• Greet visitors and direct them appropriately
• Record and transcribe meeting minutes`);
  
  // Code editor state
  const [codeContent, setCodeContent] = useState(`// Sample JavaScript code
function calculateTotal(items) {
  return items.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
}

const cart = [
  { name: 'Product 1', price: 29.99, quantity: 2 },
  { name: 'Product 2', price: 19.99, quantity: 1 }
];

const total = calculateTotal(cart);
console.log('Total:', total);`);

  // Initialize WebSocket connection
  useEffect(() => {
    if (roomId) {
      const userId = session?.user?.name || 'Test User';
      
      // Check if this is a test room (starts with 'test-room-' or 'session-')
      const isTestRoom = roomId.toString().startsWith('test-room-') || roomId.toString().startsWith('session-');
      
      if (isTestRoom) {
        // For test rooms, skip database validation and set up directly
        console.log('Test room detected, skipping validation');
        setIsHost(true); // Test rooms default to host mode
        setParticipants(['Test User', 'Test Participant']);
        
        // Add test room info to chat
        setChatMessages(prev => [
          ...prev,
          {
            id: Date.now(),
            sender: 'System',
            message: `Test Room: ${roomId}`,
            timestamp: new Date()
          },
          {
            id: Date.now() + 1,
            sender: 'System',
            message: 'Test mode - no database validation required',
            timestamp: new Date()
          }
        ]);
      } else if (session?.user?.name) {
        // For real meetings, validate meeting access
        validateMeetingAccess();
      }
      
      // Connect to WebSocket
      websocketService.connect(roomId as string, userId)
      
      // Set up event listeners
      websocketService.on('whiteboard', (data: any) => {
        // Handle whiteboard sync
        console.log('Whiteboard sync:', data)
      })
      websocketService.on('text-editor', (data: any) => {
        // Handle text editor sync
        console.log('Text editor sync:', data)
      })
      websocketService.on('code-editor', (data: any) => {
        // Handle code editor sync
        console.log('Code editor sync:', data)
      })
      websocketService.on('cursor', (data: any) => {
        // Handle cursor sync
        console.log('Cursor sync:', data)
      })
      websocketService.on('chat', (data: any) => {
        // Handle chat sync
        console.log('Chat sync:', data)
      })
      
      return () => {
        websocketService.disconnect()
      }
    }
  }, [roomId, session])

  // Cleanup WebRTC when component unmounts
  useEffect(() => {
    return () => {
      // Import and cleanup WebRTC service
      import('@/lib/webrtc').then(({ webrtcService }) => {
        webrtcService.cleanup()
      })
    }
  }, [])

  // Validate meeting access
  const validateMeetingAccess = async () => {
    try {
      const response = await fetch('/api/meetings/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId: roomId as string,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        // Redirect to meeting page with error
        router.push(`/meeting?error=${encodeURIComponent(errorData.error)}`)
        return
      }

      const data = await response.json()
      
      // Update meeting state with validated data
      setIsHost(data.meeting.userRole === 'STUDENT') // Students are hosts by default
      setParticipants([
        data.meeting.participants.student.name,
        data.meeting.participants.tutor.name
      ])
      
      // Update chat with meeting info
      setChatMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          sender: 'System',
          message: `Meeting: ${data.meeting.subject}`,
          timestamp: new Date()
        },
        {
          id: Date.now() + 1,
          sender: 'System',
          message: `Started by ${data.meeting.userRole === 'STUDENT' ? 'Student' : 'Tutor'}`,
          timestamp: new Date()
        }
      ])
      
    } catch (error) {
      console.error('Failed to validate meeting access:', error)
      router.push('/meeting?error=Failed to validate meeting access')
    }
  }

  const formatSessionTime = () => {
    const elapsed = Date.now() - sessionStartTime;
    const hours = Math.floor(elapsed / (1000 * 60 * 60));
    const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes} min`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setAttachedFiles(prev => [...prev, ...files]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      setAttachedFiles(prev => [...prev, ...files]);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleSendMessage = () => {
    if (chatInput.trim() || attachedFiles.length > 0) {
      const newMessage: ChatMessage = {
        id: Date.now(),
        sender: 'You',
        message: chatInput.trim(),
        files: attachedFiles,
        timestamp: new Date()
      };
      setChatMessages([...chatMessages, newMessage]);
      setChatInput('');
      setAttachedFiles([]);
    }
  };

  const handleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        // Check if the browser supports screen sharing
        if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
          alert('Screen sharing is not supported in this browser. Please use a modern browser like Chrome, Firefox, or Edge.');
          return;
        }

        const stream = await navigator.mediaDevices.getDisplayMedia({ 
          video: true,
          audio: false
        });
        
        setScreenShareStream(stream);
        setIsScreenSharing(true);
        
        // Handle when user stops sharing via browser controls
        stream.getVideoTracks()[0].onended = () => {
          setScreenShareStream(null);
          setIsScreenSharing(false);
        };
        
      } else {
        // Stop screen sharing
        if (screenShareStream) {
          screenShareStream.getTracks().forEach(track => track.stop());
          setScreenShareStream(null);
          setIsScreenSharing(false);
        }
      }
    } catch (error) {
      console.error('Error sharing screen:', error);
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          alert('Screen sharing permission was denied. Please allow screen sharing and try again.');
        } else if (error.name === 'NotSupportedError') {
          alert('Screen sharing is not supported in this browser or context.');
        } else {
          alert(`Failed to start screen sharing: ${error.message}`);
        }
      } else {
        alert('An unexpected error occurred while trying to share your screen.');
      }
    }
  };

  const handleRecording = () => {
    setIsRecording(!isRecording);
  };

  // Whiteboard drawing functions
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.strokeStyle = drawingTool === 'highlighter' ? drawingColor + '80' : drawingColor;
        ctx.lineWidth = drawingTool === 'highlighter' ? 8 : 2;
        ctx.lineCap = 'round';
      }
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  // Handle mode changes
  const handleModeChange = (mode: string) => {
    setEditorMode(mode);
  };

    // Render content based on editor mode
  const renderEditorContent = () => {
    const userId = session?.user?.name || 'Test User';
    
    switch (editorMode) {
      case 'whiteboard':
        return <Whiteboard roomId={roomId as string} userId={userId} />;
        
      case 'text':
        return <TextEditor initialContent={textContent} roomId={roomId as string} userId={userId} />;
        
      case 'code':
        return <CodeEditor initialCode={codeContent} language="javascript" roomId={roomId as string} userId={userId} />;
        
      default:
        return <TextEditor initialContent={textContent} roomId={roomId as string} userId={userId} />;
    }
  };

  // Check if this is a test room (starts with 'test-room-' or 'session-')
  const isTestRoom = roomId?.toString().startsWith('test-room-') || roomId?.toString().startsWith('session-')
  
  if (!session && !isTestRoom) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-600 mb-6">Please sign in to access the meeting room and start your tutoring session.</p>
          <div className="space-y-3">
            <button
              onClick={() => router.push('/auth/signin')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => router.push('/auth/signup')}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Create Account
            </button>
            <button
              onClick={() => router.push('/')}
              className="w-full text-gray-500 hover:text-gray-700 font-medium py-2 px-4 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        {/* Left - Logo */}
        <div className="flex items-center -ml-2">
          <Link href="/">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
          </Link>
        </div>
        
        {/* Center - Timer */}
        <div className="flex items-center space-x-2 text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-medium">{formatSessionTime()}</span>
        </div>
        
        {/* Right - Share Screen Button */}
        <button 
          onClick={handleScreenShare}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors ${
            isScreenSharing 
              ? 'bg-red-600 hover:bg-red-700 text-white' 
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
          </svg>
          <span>{isScreenSharing ? 'Stop Sharing' : 'Share Screen'}</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Document Editor/Content Area */}
        <div className="flex-1 flex border-r border-gray-200">
          {/* Left Sidebar - Mode Toggle Buttons */}
          <div className="w-16 bg-gray-800 flex flex-col items-center py-4 space-y-4">
            {/* Document/Whiteboard Mode Button */}
            <button 
              onClick={() => handleModeChange('whiteboard')}
              className={`p-3 rounded-lg transition-colors group ${
                editorMode === 'whiteboard' 
                  ? 'bg-blue-600 text-white' 
                  : 'hover:bg-gray-700 text-gray-400 group-hover:text-white'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
            
            {/* Text Editor Mode Button */}
            <button 
              onClick={() => handleModeChange('text')}
              className={`p-3 rounded-lg transition-colors group ${
                editorMode === 'text' 
                  ? 'bg-blue-600 text-white' 
                  : 'hover:bg-gray-700 text-gray-400 group-hover:text-white'
              }`}
            >
              <span className="text-xl font-bold">A</span>
            </button>
            
            {/* Code Editor Mode Button */}
            <button 
              onClick={() => handleModeChange('code')}
              className={`p-3 rounded-lg transition-colors group ${
                editorMode === 'code' 
                  ? 'bg-blue-600 text-white' 
                  : 'hover:bg-gray-700 text-gray-400 group-hover:text-white'
              }`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </button>
          </div>

          {/* Editor Content Area */}
          <div className="relative flex-1">
            {renderEditorContent()}
            
            {/* Screen Share Overlay */}
            {isScreenSharing && screenShareStream && (
              <div className="absolute inset-0 z-20 bg-black bg-opacity-90 flex items-center justify-center">
                <div className="relative w-full h-full">
                  <video
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                    ref={(video) => {
                      if (video) {
                        video.srcObject = screenShareStream;
                      }
                    }}
                  />
                  <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center space-x-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                    </svg>
                    <span>Screen Sharing Active</span>
                  </div>
                  <button
                    onClick={handleScreenShare}
                    className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Stop Sharing
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Video Call Interface */}
        <div className="w-96 flex flex-col border-l border-gray-200">
          {/* Video Call Header */}
          <div className="bg-gray-50 border-b border-gray-200 p-3">
            {/* View Toggle Buttons */}
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveView('video')}
                className={`px-3 py-1 text-sm rounded ${
                  activeView === 'video' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Video & Chat
              </button>
              <button
                onClick={() => setActiveView('fullBoard')}
                className={`px-3 py-1 text-sm rounded ${
                  activeView === 'fullBoard' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Full Board
              </button>
              <button
                onClick={() => setActiveView('fullVideo')}
                className={`px-3 py-1 text-sm rounded ${
                  activeView === 'fullVideo' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Full Video
              </button>
            </div>
          </div>

          {/* Video Area */}
          <div className="flex-1 p-4">
            {activeView === 'video' && (
              <div className="h-full flex flex-col">
                {/* Video Meeting Component */}
                <div className="flex-1 mb-4">
                  <VideoMeeting
                    roomId={roomId as string}
                    isHost={isHost}
                    onParticipantsChange={(participants) => {
                      // Handle participants change if needed
                    }}
                    isScreenSharing={isScreenSharing}
                    screenShareStream={screenShareStream}
                  />
                </div>

                {/* Chat Area */}
                <div 
                  className={`flex-1 flex flex-col bg-gray-50 rounded-lg transition-all duration-200 ${
                    isDragOver ? 'bg-blue-50 border-2 border-dashed border-blue-300' : ''
                  }`}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onDragLeave={handleDragLeave}
                >
                  {isDragOver && (
                    <div className="flex items-center justify-center p-4 text-blue-600">
                      <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a2 2 0 002-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm font-medium">Drop files here to attach</span>
                    </div>
                  )}
                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {chatMessages.map((message) => (
                      <div key={message.id} className="bg-white rounded-lg p-2 shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-blue-600 font-medium text-xs">{message.sender}</span>
                          <span className="text-gray-500 text-xs">
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        {message.message && (
                          <p className="text-gray-800 text-xs mb-2">{message.message}</p>
                        )}
                        {message.files && message.files.length > 0 && (
                          <div className="space-y-1">
                            {message.files.map((file, index) => (
                              <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded border">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <span className="text-xs text-gray-700 flex-1 truncate">{file.name}</span>
                                <span className="text-xs text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                                <button
                                  onClick={() => {
                                    const url = URL.createObjectURL(file);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = file.name;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                  }}
                                  className="text-blue-600 hover:text-blue-800 text-xs"
                                >
                                  Download
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Chat Input */}
                  <div className="p-3 border-t border-gray-200">
                    {/* Attached Files Display */}
                    {attachedFiles.length > 0 && (
                      <div className="mb-2 space-y-1">
                        {attachedFiles.map((file, index) => (
                          <div key={index} className="flex items-center space-x-2 p-2 bg-blue-50 rounded border border-blue-200">
                            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="text-xs text-blue-700 flex-1 truncate">{file.name}</span>
                            <span className="text-xs text-blue-500">({(file.size / 1024).toFixed(1)} KB)</span>
                            <button
                              onClick={() => handleRemoveFile(index)}
                              className="text-red-500 hover:text-red-700 text-xs"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex space-x-2">
                      {/* Hidden file input */}
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                        accept="*/*"
                      />
                      
                      {/* Paperclip button */}
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Attach files"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a2 2 0 002-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Start typing..."
                        className="flex-1 bg-white text-gray-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200"
                      />
                      <button 
                        onClick={handleSendMessage}
                        className="p-2 text-gray-400 hover:text-gray-600"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a2 2 0 002-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeView === 'fullBoard' && (
              <div className="h-full bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Whiteboard View</p>
              </div>
            )}
            {activeView === 'fullVideo' && (
              <div className="h-full bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Full Video View</p>
              </div>
            )}
          </div>

          {/* Meeting Controls */}
          <div className="bg-gray-50 border-t border-gray-200 p-4">
            <MeetingControls
              isHost={isHost}
              isScreenSharing={isScreenSharing}
              isRecording={isRecording}
              onScreenShare={handleScreenShare}
              onRecording={handleRecording}
            />
          </div>
        </div>
      </div>
    </div>
  );
} 