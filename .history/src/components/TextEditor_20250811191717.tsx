'use client'

import { useState, useRef, useEffect } from 'react'
import { websocketService, TextEditorData } from '@/lib/websocket'

interface TextEditorProps {
  initialContent?: string
  roomId: string
  userId: string
}

export default function TextEditor({ initialContent = '', roomId, userId }: TextEditorProps) {
  const [content, setContent] = useState(initialContent)
  const [fontFamily, setFontFamily] = useState('Arial')
  const [fontSize, setFontSize] = useState(16)
  const [isBold, setIsBold] = useState(false)
  const [isItalic, setIsItalic] = useState(false)
  const [isUnderlined, setIsUnderlined] = useState(false)
  const [textColor, setTextColor] = useState('#000000')
  const [backgroundColor, setBackgroundColor] = useState('#ffffff')
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right' | 'justify'>('left')
  const [textDirection, setTextDirection] = useState<'ltr' | 'rtl'>('ltr')
  const [showColorPicker, setShowColorPicker] = useState(false)
  
  const editorRef = useRef<HTMLDivElement>(null)
  const colorPickerRef = useRef<HTMLDivElement>(null)

  const fontFamilies = [
    'Arial',
    'Times New Roman',
    'Helvetica',
    'Georgia',
    'Verdana',
    'Courier New',
    'Impact',
    'Comic Sans MS'
  ]

  const fontSizes = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72]

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', 
    '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000'
  ]

  const toggleFormat = (format: 'bold' | 'italic' | 'underline') => {
    document.execCommand(format, false)
    
    switch (format) {
      case 'bold':
        setIsBold(!isBold)
        break
      case 'italic':
        setIsItalic(!isItalic)
        break
      case 'underline':
        setIsUnderlined(!isUnderlined)
        break
    }
  }

  const changeFontFamily = (family: string) => {
    document.execCommand('fontName', false, family)
    setFontFamily(family)
  }

  const changeFontSize = (size: number) => {
    document.execCommand('fontSize', false, size.toString())
    setFontSize(size)
  }

  const changeTextColor = (color: string) => {
    document.execCommand('foreColor', false, color)
    setTextColor(color)
  }

  const changeBackgroundColor = (color: string) => {
    document.execCommand('hiliteColor', false, color)
    setBackgroundColor(color)
  }

  const changeAlignment = (align: 'left' | 'center' | 'right' | 'justify') => {
    document.execCommand('justify' + align.charAt(0).toUpperCase() + align.slice(1), false)
    setAlignment(align)
  }

  const toggleTextDirection = () => {
    const newDirection = textDirection === 'ltr' ? 'rtl' : 'ltr'
    setTextDirection(newDirection)
    if (editorRef.current) {
      editorRef.current.style.direction = newDirection
      editorRef.current.style.textAlign = newDirection === 'rtl' ? 'right' : 'left'
    }
  }

  const insertLink = () => {
    const url = prompt('Enter URL:')
    if (url) {
      document.execCommand('createLink', false, url)
    }
  }

  const insertList = (type: 'ordered' | 'unordered') => {
    if (type === 'ordered') {
      document.execCommand('insertOrderedList', false)
    } else {
      document.execCommand('insertUnorderedList', false)
    }
  }

  const clearFormatting = () => {
    document.execCommand('removeFormat', false)
    setIsBold(false)
    setIsItalic(false)
    setIsUnderlined(false)
    setTextColor('#000000')
    setBackgroundColor('#ffffff')
    setAlignment('left')
  }

  const handleContentChange = () => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML
      setContent(newContent)
      
      // Sync content changes with other participants
      websocketService.syncTextEditor({
        content: newContent
      })
    }
  }

  // WebSocket event handlers
  useEffect(() => {
    const handleTextEditorSync = (data: TextEditorData) => {
      if (data.content !== content) {
        setContent(data.content)
        if (editorRef.current) {
          editorRef.current.innerHTML = data.content
        }
      }
    }

    websocketService.on('text-editor', handleTextEditorSync)

    return () => {
      websocketService.off('text-editor', handleTextEditorSync)
    }
  }, [content])

  useEffect(() => {
    // Initialize text direction
    if (editorRef.current) {
      editorRef.current.style.direction = textDirection
      editorRef.current.style.textAlign = textDirection === 'rtl' ? 'right' : 'left'
    }
  }, [textDirection])

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Add placeholder styles
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      [contenteditable][data-placeholder]:empty:before {
        content: attr(data-placeholder);
        color: #9ca3af;
        pointer-events: none;
        font-style: italic;
        position: absolute;
      }
    `
    document.head.appendChild(style)
    
    return () => {
      document.head.removeChild(style)
    }
  }, [])

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Toolbar - Matching the image layout */}
      <div className="bg-white border-b border-gray-200 p-3 shadow-sm">
        <div className="flex items-center space-x-6">
          {/* Text Editor Button (Green) */}
          <button className="bg-green-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-green-700 transition-colors">
            Text editor
          </button>

          {/* Undo/Redo */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => document.execCommand('undo', false)}
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Undo"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </button>
            <button
              onClick={() => document.execCommand('redo', false)}
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Redo"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
              </svg>
            </button>
          </div>

          {/* Font Family Dropdown */}
          <select
            value={fontFamily}
            onChange={(e) => changeFontFamily(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1 text-sm min-w-[100px]"
          >
            {fontFamilies.map((font) => (
              <option key={font} value={font} style={{ fontFamily: font }}>
                {font}
              </option>
            ))}
          </select>

          {/* Font Size Dropdown */}
          <select
            value={fontSize}
            onChange={(e) => changeFontSize(Number(e.target.value))}
            className="border border-gray-300 rounded px-2 py-1 text-sm min-w-[60px]"
          >
            {fontSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          {/* Text Color Dropdown (A with dropdown) */}
          <div className="relative group" ref={colorPickerRef}>
            <button 
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="flex items-center space-x-1 border border-gray-300 rounded px-2 py-1 text-sm hover:bg-gray-50 transition-colors"
            >
              <span className="font-bold text-lg" style={{ color: textColor }}>A</span>
              <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showColorPicker && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg p-2 z-10">
                <div className="text-xs font-medium text-gray-700 mb-2">Text Color</div>
                <div className="grid grid-cols-5 gap-1">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => {
                        changeTextColor(color)
                        setShowColorPicker(false)
                      }}
                      className={`w-6 h-6 rounded border-2 transition-all ${
                        textColor === color 
                          ? 'border-gray-800 scale-110' 
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => changeTextColor(e.target.value)}
                  className="w-full mt-2 h-8 rounded border border-gray-300 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Background Color Picker */}
          <div className="relative">
            <button 
              onClick={() => {
                const color = prompt('Enter background color (hex code or name):', backgroundColor)
                if (color) {
                  changeBackgroundColor(color)
                }
              }}
              className="flex items-center space-x-1 border border-gray-300 rounded px-2 py-1 text-sm hover:bg-gray-50 transition-colors"
              title="Background Color"
            >
              <div 
                className="w-4 h-4 rounded border border-gray-300"
                style={{ backgroundColor: backgroundColor === '#ffffff' ? 'transparent' : backgroundColor }}
              />
              <span className="text-xs text-gray-600">BG</span>
            </button>
          </div>

          {/* Text Styling Buttons */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => toggleFormat('bold')}
              className={`p-1.5 rounded transition-colors ${
                isBold 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Bold"
            >
              <span className="font-bold text-sm">B</span>
            </button>
            <button
              onClick={() => toggleFormat('italic')}
              className={`p-1.5 rounded transition-colors ${
                isItalic 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Italic"
            >
              <span className="italic text-sm">I</span>
            </button>
            <button
              onClick={() => toggleFormat('underline')}
              className={`p-1.5 rounded transition-colors ${
                isUnderlined 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Underline"
            >
              <span className="underline text-sm">U</span>
            </button>
          </div>

          {/* Alignment Buttons */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => changeAlignment('left')}
              className={`p-1.5 rounded transition-colors ${
                alignment === 'left' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Align Left"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => changeAlignment('center')}
              className={`p-1.5 rounded transition-colors ${
                alignment === 'center' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Align Center"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => changeAlignment('right')}
              className={`p-1.5 rounded transition-colors ${
                alignment === 'right' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Align Right"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => changeAlignment('justify')}
              className={`p-1.5 rounded transition-colors ${
                alignment === 'justify' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Justify"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          {/* Text Direction Button */}
          <button
            onClick={toggleTextDirection}
            className={`p-1.5 rounded transition-colors ${
              textDirection === 'rtl' 
                ? 'bg-blue-600 text-white' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            title={textDirection === 'ltr' ? 'Right-to-Left' : 'Left-to-Right'}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-9 9 9" />
            </svg>
          </button>

          {/* List Buttons */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => insertList('unordered')}
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Bullet List"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => insertList('ordered')}
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Numbered List"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v12a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </button>
          </div>

          {/* Link Button */}
          <button
            onClick={insertLink}
            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
            title="Insert Link"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </button>

          {/* Clear Formatting Button */}
          <button
            onClick={clearFormatting}
            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
            title="Clear Formatting"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div
          ref={editorRef}
          contentEditable
          onInput={handleContentChange}
          onFocus={() => {
            if (editorRef.current && !editorRef.current.innerHTML.trim()) {
              editorRef.current.innerHTML = ''
            }
          }}
          className="min-h-full max-w-4xl mx-auto prose prose-lg max-w-none focus:outline-none border-0"
          style={{
            fontFamily,
            fontSize: `${fontSize}px`,
            color: textColor,
            backgroundColor: backgroundColor === '#ffffff' ? 'transparent' : backgroundColor,
            direction: textDirection,
            textAlign: textDirection === 'rtl' ? 'right' : 'left'
          }}
          data-placeholder="Start typing here..."
        />
      </div>
    </div>
  )
} 