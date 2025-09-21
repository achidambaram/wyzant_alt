'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeftIcon,
  PencilIcon,
  BeakerIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  RectangleGroupIcon
} from '@heroicons/react/24/outline'

export default function WhiteboardPage() {
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen')
  const [color, setColor] = useState('#000000')
  const [brushSize, setBrushSize] = useState(2)
  const [isCollaborating, setIsCollaborating] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Set initial styles
    ctx.strokeStyle = color
    ctx.lineWidth = brushSize
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }, [color, brushSize])

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true)
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = brushSize * 2
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.lineWidth = brushSize
      ctx.strokeStyle = color
    }

    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.closePath()
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const downloadCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement('a')
    link.download = 'whiteboard.png'
    link.href = canvas.toDataURL()
    link.click()
  }

  const toggleCollaboration = () => {
    setIsCollaborating(!isCollaborating)
    // In a real app, this would enable real-time collaboration
  }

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
                <RectangleGroupIcon className="h-6 w-6 text-primary-600" />
                <h1 className="text-xl font-semibold text-gray-900">Whiteboard</h1>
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
              <button
                onClick={downloadCanvas}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
              >
                <ArrowDownTrayIcon className="h-4 w-4 inline mr-1" />
                Download
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Toolbar */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {/* Tool Selection */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setTool('pen')}
                    className={`p-2 rounded-lg transition-colors ${
                      tool === 'pen' 
                        ? 'bg-primary-100 text-primary-600' 
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setTool('eraser')}
                    className={`p-2 rounded-lg transition-colors ${
                      tool === 'eraser' 
                        ? 'bg-primary-100 text-primary-600' 
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <BeakerIcon className="h-5 w-5" />
                  </button>
                </div>

                {/* Color Picker */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Color:</span>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
                  />
                </div>

                {/* Brush Size */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Size:</span>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-20"
                  />
                  <span className="text-sm text-gray-600 w-8">{brushSize}</span>
                </div>
              </div>

              {/* Clear Button */}
              <button
                onClick={clearCanvas}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
              >
                <TrashIcon className="h-4 w-4 inline mr-1" />
                Clear
              </button>
            </div>
          </div>

          {/* Canvas */}
          <div className="p-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg bg-white">
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="w-full h-[600px] cursor-crosshair"
                style={{ touchAction: 'none' }}
              />
            </div>
          </div>

          {/* Collaboration Status */}
          {isCollaborating && (
            <div className="bg-green-50 px-6 py-3 border-t border-green-200">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-700 font-medium">
                  Collaboration active - Others can join and draw with you
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-2">How to use:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Use the pen tool to draw on the whiteboard</li>
            <li>• Use the eraser tool to remove drawings</li>
            <li>• Change colors and brush sizes using the toolbar</li>
            <li>• Click "Start Collaboration" to enable real-time sharing</li>
            <li>• Download your work as an image</li>
          </ul>
        </div>
      </div>
    </div>
  )
} 