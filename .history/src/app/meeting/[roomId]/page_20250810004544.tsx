'use client'

import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useRef } from 'react';
import MeetingControls from '@/components/MeetingControls';
import Whiteboard from '@/components/Whiteboard';
import TextEditor from '@/components/TextEditor';
import CodeEditor from '@/components/CodeEditor';

export default function MeetingRoom() {
  const params = useParams();
  const roomId = params.roomId;
  const { data: session } = useSession();
  
  // Meeting state
  const [participants, setParticipants] = useState<string[]>(['Tutor', 'Student']);
  const [isHost, setIsHost] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [screenShareStream, setScreenShareStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [activeView, setActiveView] = useState('video');
  
  // Chat state
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: 'Mac', message: 'I have two things to work on today', timestamp: new Date(Date.now() - 1000 * 60 * 20) },
    { id: 2, sender: 'System', message: 'Mac has left', timestamp: new Date(Date.now() - 1000 * 60 * 18) },
  ]);
  const [chatInput, setChatInput] = useState('');
  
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

  const formatSessionTime = () => {
    const elapsed = Date.now() - sessionStartTime;
    const hours = Math.floor(elapsed / (1000 * 60 * 60));
    const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes} min`;
  };

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      const newMessage = {
        id: Date.now(),
        sender: 'You',
        message: chatInput.trim(),
        timestamp: new Date()
      };
      setChatMessages([...chatMessages, newMessage]);
      setChatInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        setScreenShareStream(stream);
        setIsScreenSharing(true);
      } else {
        screenShareStream?.getTracks().forEach(track => track.stop());
        setScreenShareStream(null);
        setIsScreenSharing(false);
      }
    } catch (error) {
      console.error('Error sharing screen:', error);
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
    switch (editorMode) {
      case 'whiteboard':
        return (
          <div className="flex-1 flex flex-col">
            {/* Whiteboard Toolbar */}
            <div className="bg-gray-50 border-b border-gray-200 p-3">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Tool:</span>
                  <button
                    onClick={() => setDrawingTool('pencil')}
                    className={`px-3 py-1 rounded text-sm ${
                      drawingTool === 'pencil' 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    ✏️ Pencil
                  </button>
                  <button
                    onClick={() => setDrawingTool('highlighter')}
                    className={`px-3 py-1 rounded text-sm ${
                      drawingTool === 'highlighter' 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    🖍️ Highlighter
                  </button>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Color:</span>
                  <input
                    type="color"
                    value={drawingColor}
                    onChange={(e) => setDrawingColor(e.target.value)}
                    className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
                  />
                </div>
                
                <button
                  onClick={clearCanvas}
                  className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                >
                  🗑️ Clear
                </button>
              </div>
            </div>
            
            {/* Drawing Canvas */}
            <div className="flex-1 p-4 bg-white">
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                className="border border-gray-300 rounded-lg cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
            </div>
          </div>
        );
        
      case 'text':
        return (
          <div className="flex-1 flex flex-col">
            {/* Document Editor Header */}
            <div className="bg-gray-50 border-b border-gray-200 p-3">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <button className="p-2 hover:bg-gray-200 rounded">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </button>
                </div>
                
                {/* Formatting Toolbar */}
                <div className="flex items-center space-x-2">
                  <select className="border border-gray-300 rounded px-2 py-1 text-sm">
                    <option>Arial</option>
                    <option>Times New Roman</option>
                    <option>Helvetica</option>
                  </select>
                  <select className="border border-gray-300 rounded px-2 py-1 text-sm">
                    <option>18</option>
                    <option>16</option>
                    <option>14</option>
                    <option>12</option>
                  </select>
                  <button className="p-2 hover:bg-gray-200 rounded">
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12h8M6 16h8M6 8h8" />
                    </svg>
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded">
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded">
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Text Editor Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="w-full h-full p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Start typing your document..."
              />
            </div>
          </div>
        );
        
      case 'code':
        return (
          <div className="flex-1 flex flex-col">
            {/* Code Editor Header */}
            <div className="bg-gray-50 border-b border-gray-200 p-3">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Language:</span>
                  <select className="border border-gray-300 rounded px-2 py-1 text-sm">
                    <option>JavaScript</option>
                    <option>Python</option>
                    <option>Java</option>
                    <option>C++</option>
                    <option>HTML/CSS</option>
                  </select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700">
                    ▶️ Run Code
                  </button>
                  <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                    💾 Save
                  </button>
                </div>
              </div>
            </div>

            {/* Code Editor Content */}
            <div className="flex-1 p-4 bg-gray-900">
              <textarea
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                className="w-full h-full p-4 bg-gray-900 text-green-400 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="// Start coding here..."
                style={{ fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace' }}
              />
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  if (!session) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p>Please sign in to access the meeting room.</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-gray-900">Wyzant Online</h1>
          <div className="flex items-center space-x-2 text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium">{formatSessionTime()}</span>
          </div>
        </div>
        
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
          </svg>
          <span>Share Screen</span>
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
          {renderEditorContent()}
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
                {/* Main Video Area */}
                <div className="flex-1 bg-gray-800 rounded-lg overflow-hidden relative mb-4">
                  <video
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* Simulated video content - you can replace with actual video */}
                  <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="w-24 h-24 bg-gray-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium">Tutor Video</p>
                    </div>
                  </div>
                  
                  {/* Small inset video in bottom-right */}
                  <div className="absolute bottom-4 right-4 w-20 h-20 bg-gray-700 rounded-lg overflow-hidden">
                    <video
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {/* Simulated local video */}
                    <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                      <div className="text-center text-white">
                        <div className="w-8 h-8 bg-gray-500 rounded-full mx-auto mb-1 flex items-center justify-center">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <p className="text-xs">You</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-gray-50 rounded-lg">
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
                        <p className="text-gray-800 text-xs">{message.message}</p>
                      </div>
                    ))}
                  </div>

                  {/* Chat Input */}
                  <div className="p-3 border-t border-gray-200">
                    <div className="flex space-x-2">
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
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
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