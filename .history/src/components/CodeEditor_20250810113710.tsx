'use client'

import { useState, useRef, useEffect } from 'react'
import { websocketService, CodeEditorData } from '@/lib/websocket'

interface CodeEditorProps {
  initialCode?: string
  language?: string
  roomId: string
  userId: string
}

export default function CodeEditor({ initialCode = '', language = 'javascript', roomId, userId }: CodeEditorProps) {
  const [code, setCode] = useState(initialCode)
  const [selectedLanguage, setSelectedLanguage] = useState(language)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [fontSize, setFontSize] = useState(14)
  const [lineNumbers, setLineNumbers] = useState(true)
  const [wordWrap, setWordWrap] = useState(false)
  const [autoComplete, setAutoComplete] = useState(true)
  
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const lineNumbersRef = useRef<HTMLDivElement>(null)
  const editorContainerRef = useRef<HTMLDivElement>(null)

  const languages = [
    'javascript',
    'typescript',
    'python',
    'java',
    'cpp',
    'csharp',
    'php',
    'ruby',
    'go',
    'rust',
    'swift',
    'kotlin',
    'html',
    'css',
    'sql',
    'json',
    'xml',
    'yaml',
    'markdown',
    'bash'
  ]

  const themes = [
    { name: 'Dark', value: 'dark', bg: 'bg-gray-900', text: 'text-gray-100' },
    { name: 'Light', value: 'light', bg: 'bg-white', text: 'text-gray-900' }
  ]

  const fontSizes = [10, 12, 14, 16, 18, 20, 22, 24]

  // Sample code templates for different languages
  const codeTemplates: Record<string, string> = {
    javascript: `// Sample JavaScript code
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
console.log('Total:', total);`,
    python: `# Python Example
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

# Calculate first 10 Fibonacci numbers
for i in range(10):
    print(fibonacci(i))`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Example Page</title>
</head>
<body>
    <h1>Hello World!</h1>
    <p>This is a sample HTML page.</p>
</body>
</html>`,
    css: `/* CSS Example */
.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
}

.button {
    background-color: #007bff;
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
}

.button:hover {
    background-color: #0056b3;
}`,
    sql: `-- SQL Example
SELECT 
    u.first_name,
    u.last_name,
    COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.created_at >= '2023-01-01'
GROUP BY u.id, u.first_name, u.last_name
HAVING COUNT(o.id) > 0
ORDER BY order_count DESC;`
  }

  // WebSocket event handlers
  useEffect(() => {
    const handleCodeEditorSync = (data: CodeEditorData) => {
      if (data.code !== code) {
        setCode(data.code)
        if (textareaRef.current) {
          textareaRef.current.value = data.code
        }
      }
      if (data.language !== selectedLanguage) {
        setSelectedLanguage(data.language)
      }
      if (data.theme !== theme && (data.theme === 'light' || data.theme === 'dark')) {
        setTheme(data.theme as 'light' | 'dark')
      }
    }

    websocketService.on('code-editor', handleCodeEditorSync)

    return () => {
      websocketService.off('code-editor', handleCodeEditorSync)
    }
  }, [code, selectedLanguage, theme])

  // Sync scroll between textarea and line numbers
  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }

  // Update line numbers when code changes
  const updateLineNumbers = () => {
    if (lineNumbersRef.current) {
      const lines = code.split('\n')
      const lineNumbersHtml = lines.map((_, index) => 
        `<div class="line-number text-right text-gray-400 select-none" style="padding: 16px 16px 16px 0; line-height: 1.5; height: 24px; display: flex; align-items: center; justify-content: flex-end;">${index + 1}</div>`
      ).join('')
      lineNumbersRef.current.innerHTML = lineNumbersHtml
    }
  }

  // Handle textarea input to ensure line numbers stay in sync
  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value)
    // Force line number update on next tick to ensure perfect sync
    setTimeout(() => {
      updateLineNumbers()
    }, 0)
  }

  // Handle textarea keydown for better line number sync
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' || e.key === 'Backspace' || e.key === 'Delete') {
      // Update line numbers immediately for these keys
      setTimeout(() => {
        updateLineNumbers()
      }, 0)
    }
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
    }
    updateLineNumbers()
  }, [code])

  useEffect(() => {
    updateLineNumbers()
  }, [lineNumbers])

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value
    setCode(newCode)
    
    // Sync code changes with other participants
    websocketService.syncCodeEditor({
      code: newCode,
      language: selectedLanguage,
      theme: theme
    })
  }

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang)
    if (codeTemplates[lang]) {
      setCode(codeTemplates[lang])
    }
    
    // Sync language change with other participants
    websocketService.syncCodeEditor({
      code: code,
      language: lang,
      theme: theme
    })
  }

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme)
    
    // Sync theme change with other participants
    websocketService.syncCodeEditor({
      code: code,
      language: selectedLanguage,
      theme: newTheme
    })
  }

  const formatCode = () => {
    // Basic code formatting - in a real app, you'd use a proper formatter
    let formatted = code
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/\s*{\s*/g, ' {\n  ') // Format opening braces
      .replace(/\s*}\s*/g, '\n}') // Format closing braces
      .replace(/\s*;\s*/g, ';\n  ') // Format semicolons
      .replace(/\n\s*\n/g, '\n') // Remove empty lines
      .trim()
    
    setCode(formatted)
    
    // Sync formatted code with other participants
    websocketService.syncCodeEditor({
      code: formatted,
      language: selectedLanguage,
      theme: theme
    })
  }

  const clearCode = () => {
    setCode('')
    
    // Sync cleared code with other participants
    websocketService.syncCodeEditor({
      code: '',
      language: selectedLanguage,
      theme: theme
    })
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      // You could add a toast notification here instead of alert
      console.log('Code copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `code.${getFileExtension(selectedLanguage)}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getFileExtension = (lang: string): string => {
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      csharp: 'cs',
      php: 'php',
      ruby: 'rb',
      go: 'go',
      rust: 'rs',
      swift: 'swift',
      kotlin: 'kt',
      html: 'html',
      css: 'css',
      sql: 'sql',
      json: 'json',
      xml: 'xml',
      yaml: 'yml',
      markdown: 'md',
      bash: 'sh'
    }
    return extensions[lang] || 'txt'
  }

  const getLanguageIcon = (lang: string) => {
    const icons: Record<string, string> = {
      javascript: '⚡',
      typescript: '🔷',
      python: '🐍',
      java: '☕',
      cpp: '⚙️',
      csharp: '🔷',
      php: '🐘',
      ruby: '💎',
      go: '🐹',
      rust: '🦀',
      swift: '🍎',
      kotlin: '🔷',
      html: '🌐',
      css: '🎨',
      sql: '🗄️',
      json: '📄',
      xml: '📋',
      yaml: '📝',
      markdown: '📝',
      bash: '💻'
    }
    return icons[lang] || '📄'
  }

  return (
    <div className={`h-full flex flex-col ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'}`}>
      {/* Professional Toolbar */}
      <div className={`border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'} p-4`}>
        {/* Top Row - Language, Theme, Size, Options */}
        <div className="flex flex-col space-y-4">
          {/* Primary Controls Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              {/* Language Selection */}
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-400">Language:</span>
                <div className="relative">
                  <select
                    value={selectedLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className={`appearance-none border rounded-lg px-4 py-2 text-sm font-medium transition-colors pr-8 ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-gray-100 hover:border-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50' 
                        : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50'
                    }`}
                  >
                    {languages.map((lang) => (
                      <option key={lang} value={lang}>
                        {getLanguageIcon(lang)} {lang.charAt(0).toUpperCase() + lang.slice(1)}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Theme Selection */}
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-400">Theme:</span>
                <div className="flex space-x-1">
                  {themes.map((themeOption) => (
                    <button
                      key={themeOption.value}
                      onClick={() => handleThemeChange(themeOption.value as 'light' | 'dark')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        theme === themeOption.value
                          ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                          : theme === 'dark'
                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:shadow-md'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:shadow-md'
                      }`}
                    >
                      {themeOption.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size */}
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-400">Size:</span>
                <div className="relative">
                  <select
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className={`appearance-none border rounded-lg px-4 py-2 text-sm font-medium transition-colors pr-8 ${
                      theme === 'dark' 
                        ? 'border-gray-600 bg-gray-700 text-gray-100 hover:border-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50' 
                        : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50'
                    }`}
                  >
                    {fontSizes.map((size) => (
                      <option key={size} value={size}>
                        {size}px
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Options Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              {/* Checkbox Options */}
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={lineNumbers}
                      onChange={(e) => setLineNumbers(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 border-2 rounded transition-all duration-200 ${
                      lineNumbers 
                        ? 'bg-blue-600 border-blue-600' 
                        : theme === 'dark' 
                          ? 'border-gray-500 bg-gray-700' 
                          : 'border-gray-400 bg-white'
                    }`}>
                      {lineNumbers && (
                        <svg className="w-3 h-3 text-white mx-auto mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className={`text-sm font-medium transition-colors ${
                    lineNumbers ? 'text-blue-600' : 'text-gray-400'
                  }`}>Line Numbers</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={wordWrap}
                      onChange={(e) => setWordWrap(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 border-2 rounded transition-all duration-200 ${
                      wordWrap 
                        ? 'bg-blue-600 border-blue-600' 
                        : theme === 'dark' 
                          ? 'border-gray-500 bg-gray-700' 
                          : 'border-gray-400 bg-white'
                    }`}>
                      {wordWrap && (
                        <svg className="w-3 h-3 text-white mx-auto mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className={`text-sm font-medium transition-colors ${
                    wordWrap ? 'text-blue-600' : 'text-gray-600'
                  }`}>Word Wrap</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={autoComplete}
                      onChange={(e) => setAutoComplete(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 border-2 rounded transition-all duration-200 ${
                      autoComplete 
                        ? 'bg-blue-600 border-blue-600' 
                        : theme === 'dark' 
                          ? 'border-gray-500 bg-gray-700' 
                          : 'border-gray-400 bg-white'
                    }`}>
                      {autoComplete && (
                        <svg className="w-3 h-3 text-white mx-auto mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className={`text-sm font-medium transition-colors ${
                    autoComplete ? 'text-blue-600' : 'text-gray-600'
                  }`}>Auto-complete</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row - Action Buttons */}
        <div className="flex items-center space-x-3 pt-2 border-t border-gray-600/30">
          <button
            onClick={formatCode}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
            title="Format Code"
          >
            Format
          </button>
          <button
            onClick={copyCode}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
            title="Copy Code"
          >
            Copy
          </button>
          <button
            onClick={downloadCode}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
            title="Download Code"
          >
            Download
          </button>
          <button
            onClick={clearCode}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
            title="Clear Code"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Code Editor with Proper Line Numbers */}
      <div className="flex-1 flex overflow-hidden">
        {/* Line Numbers */}
        {lineNumbers && (
          <div 
            ref={lineNumbersRef}
            className={`w-16 border-r ${
              theme === 'dark' 
                ? 'border-gray-700 bg-gray-800' 
                : 'border-gray-200 bg-gray-50'
            } overflow-y-auto select-none`}
            style={{ 
              fontSize: `${fontSize}px`,
              lineHeight: '24px'
            }}
          />
        )}
        
        {/* Code Textarea */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleCodeChange}
            onScroll={handleScroll}
            onInput={handleTextareaInput}
            onKeyDown={handleKeyDown}
            className={`w-full h-full resize-none focus:outline-none font-mono ${
              theme === 'dark' 
                ? 'bg-gray-900 text-gray-100' 
                : 'bg-white text-gray-900'
            }`}
            style={{ 
              fontSize: `${fontSize}px`,
              whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
              lineHeight: '24px',
              padding: '16px'
            }}
            placeholder={`Enter your ${selectedLanguage} code here...`}
            spellCheck={false}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className={`border-t p-3 text-xs ${
        theme === 'dark' 
          ? 'border-gray-700 bg-gray-800' 
          : 'border-gray-200 bg-gray-50'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-gray-400">
            Language: {selectedLanguage.charAt(0).toUpperCase() + selectedLanguage.slice(1)} | 
            Lines: {code.split('\n').length} | 
            Characters: {code.length}
          </span>
          <span className="text-gray-400">
            {autoComplete ? 'Auto-complete: ON' : 'Auto-complete: OFF'} | 
            Theme: {theme.charAt(0).toUpperCase() + theme.slice(1)}
          </span>
        </div>
      </div>
    </div>
  )
} 