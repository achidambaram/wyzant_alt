'use client'

import { useState, useRef } from 'react'

interface TextEditorProps {
  initialContent?: string
}

export default function TextEditor({ initialContent = '' }: TextEditorProps) {
  const [content, setContent] = useState(initialContent)
  const [fontFamily, setFontFamily] = useState('Arial')
  const [fontSize, setFontSize] = useState(16)
  const [isBold, setIsBold] = useState(false)
  const [isItalic, setIsItalic] = useState(false)
  const [isUnderlined, setIsUnderlined] = useState(false)
  const [textColor, setTextColor] = useState('#000000')
  const [backgroundColor, setBackgroundColor] = useState('#ffffff')
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right' | 'justify'>('left')
  
  const editorRef = useRef<HTMLDivElement>(null)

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
      setContent(editorRef.current.innerHTML)
    }
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-200 p-3">
        <div className="flex items-center space-x-4 flex-wrap">
          {/* Font Family */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Font:</span>
            <select
              value={fontFamily}
              onChange={(e) => changeFontFamily(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            >
              {fontFamilies.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
          </div>

          {/* Font Size */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Size:</span>
            <select
              value={fontSize}
              onChange={(e) => changeFontSize(Number(e.target.value))}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            >
              {fontSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          {/* Text Formatting */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => toggleFormat('bold')}
              className={`p-2 rounded transition-colors ${
                isBold 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Bold"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12h8M6 16h8M6 8h8" />
              </svg>
            </button>
            <button
              onClick={() => toggleFormat('italic')}
              className={`p-2 rounded transition-colors ${
                isItalic 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Italic"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </button>
            <button
              onClick={() => toggleFormat('underline')}
              className={`p-2 rounded transition-colors ${
                isUnderlined 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Underline"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          {/* Text Color */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Text:</span>
            <div className="flex space-x-1">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => changeTextColor(color)}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${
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
              className="w-6 h-6 rounded border border-gray-300 cursor-pointer"
            />
          </div>

          {/* Background Color */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">BG:</span>
            <div className="flex space-x-1">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => changeBackgroundColor(color)}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${
                    backgroundColor === color 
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
              value={backgroundColor}
              onChange={(e) => changeBackgroundColor(e.target.value)}
              className="w-6 h-6 rounded border border-gray-300 cursor-pointer"
            />
          </div>

          {/* Alignment */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => changeAlignment('left')}
              className={`p-2 rounded transition-colors ${
                alignment === 'left' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Align Left"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => changeAlignment('center')}
              className={`p-2 rounded transition-colors ${
                alignment === 'center' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Align Center"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => changeAlignment('right')}
              className={`p-2 rounded transition-colors ${
                alignment === 'right' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Align Right"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          {/* Additional Tools */}
          <div className="flex items-center space-x-1">
            <button
              onClick={insertLink}
              className="p-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              title="Insert Link"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-.758l1.102-1.101a4 4 0 105.656-5.656l-1.102 1.101m-.758-.758l1.102-1.101a4 4 0 105.656-5.656l-1.102 1.101" />
              </svg>
            </button>
            <button
              onClick={() => insertList('unordered')}
              className="p-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              title="Bullet List"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button
              onClick={() => insertList('ordered')}
              className="p-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              title="Numbered List"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
            </button>
            <button
              onClick={clearFormatting}
              className="p-2 bg-red-100 text-red-700 rounded hover:bg-red-200"
              title="Clear Formatting"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div
          ref={editorRef}
          contentEditable
          onInput={handleContentChange}
          className="min-h-full max-w-4xl mx-auto prose prose-lg max-w-none focus:outline-none"
          style={{
            fontFamily,
            fontSize: `${fontSize}px`,
            color: textColor,
            backgroundColor: backgroundColor === '#ffffff' ? 'transparent' : backgroundColor
          }}
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </div>
  )
} 