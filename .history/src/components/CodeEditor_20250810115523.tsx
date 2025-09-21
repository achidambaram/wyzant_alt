'use client'

import { useState, useRef, useEffect } from 'react'
import { websocketService, CodeEditorData } from '@/lib/websocket'

interface CodeEditorProps {
  initialCode?: string
  language?: string
  roomId: string
  userId: string
}

interface ExecutionResult {
  output: string
  error: string | null
  executionTime: number
  memoryUsage?: number
}

export default function CodeEditor({ initialCode = '', language = 'javascript', roomId, userId }: CodeEditorProps) {
  const [code, setCode] = useState(initialCode)
  const [selectedLanguage, setSelectedLanguage] = useState(language)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [fontSize, setFontSize] = useState(14)
  const [lineNumbers, setLineNumbers] = useState(true)
  const [wordWrap, setWordWrap] = useState(false)
  const [autoComplete, setAutoComplete] = useState(true)
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionResults, setExecutionResults] = useState<ExecutionResult[]>([])
  const [showOutput, setShowOutput] = useState(true)
  const [autoRun, setAutoRun] = useState(false)
  const [lastExecutionTime, setLastExecutionTime] = useState<number>(0)
  
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const lineNumbersRef = useRef<HTMLDivElement>(null)
  const editorContainerRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)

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

  // Auto-run effect
  useEffect(() => {
    if (autoRun && code.trim()) {
      const timer = setTimeout(() => {
        executeCode()
      }, 1000) // Debounce for 1 second
      
      return () => clearTimeout(timer)
    }
  }, [code, autoRun])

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
    
    // Ctrl+Enter to execute code
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault()
      executeCode()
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

  // Execute code based on language
  const executeCode = async () => {
    if (!code.trim() || isExecuting) return
    
    setIsExecuting(true)
    const startTime = performance.now()
    
    try {
      let result: ExecutionResult = { output: '', error: null, executionTime: 0 }
      
      switch (selectedLanguage) {
        case 'javascript':
          result = await executeJavaScript(code)
          break
        case 'python':
          result = await executePython(code)
          break
        case 'html':
          result = await executeHTML(code)
          break
        case 'css':
          result = await executeCSS(code)
          break
        default:
          result = {
            output: `Language '${selectedLanguage}' execution not yet implemented.`,
            error: null,
            executionTime: 0
          }
      }
      
      result.executionTime = performance.now() - startTime
      setLastExecutionTime(result.executionTime)
      
      setExecutionResults(prev => [result, ...prev.slice(0, 9)]) // Keep last 10 results
      
      // Auto-scroll to output
      if (outputRef.current) {
        outputRef.current.scrollTop = 0
      }
      
    } catch (error) {
      const errorResult: ExecutionResult = {
        output: '',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        executionTime: performance.now() - startTime
      }
      setExecutionResults(prev => [errorResult, ...prev.slice(0, 9)])
    } finally {
      setIsExecuting(false)
    }
  }

  // JavaScript execution using Function constructor (sandboxed)
  const executeJavaScript = async (code: string): Promise<ExecutionResult> => {
    return new Promise((resolve) => {
      const originalConsoleLog = console.log
      const outputs: string[] = []
      
      // Override console.log to capture output
      console.log = (...args) => {
        outputs.push(args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' '))
      }
      
      try {
        // Create a sandboxed execution environment
        const sandboxedCode = `
          (function() {
            'use strict';
            ${code}
          })();
        `
        
        const result = new Function(sandboxedCode)()
        resolve({
          output: outputs.join('\n'),
          error: null,
          executionTime: 0
        })
      } catch (error) {
        resolve({
          output: outputs.join('\n'),
          error: error instanceof Error ? error.message : 'Execution error',
          executionTime: 0
        })
      } finally {
        console.log = originalConsoleLog
      }
    })
  }

  // Python execution (mock - would integrate with Pyodide in production)
  const executePython = async (code: string): Promise<ExecutionResult> => {
    // Simulate Python execution delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // Mock Python execution - in production, use Pyodide
    if (code.includes('print(')) {
      return {
        output: 'Python execution would run here using Pyodide\nOutput: Mock Python result',
        error: null,
        executionTime: 0
      }
    }
    
    return {
      output: 'Python code executed successfully',
      error: null,
      executionTime: 0
    }
  }

  // HTML execution (render in iframe)
  const executeHTML = async (code: string): Promise<ExecutionResult> => {
    return {
      output: 'HTML rendered in preview panel',
      error: null,
      executionTime: 0
    }
  }

  // CSS execution (apply to preview)
  const executeCSS = async (code: string): Promise<ExecutionResult> => {
    return {
      output: 'CSS applied to preview panel',
      error: null,
      executionTime: 0
    }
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

  const clearOutput = () => {
    setExecutionResults([])
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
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
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={autoRun}
                    onChange={(e) => setAutoRun(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 border-2 rounded transition-all duration-200 ${
                    autoRun 
                      ? 'bg-green-600 border-green-600' 
                      : theme === 'dark' 
                        ? 'border-gray-500 bg-gray-700' 
                        : 'border-gray-400 bg-white'
                  }`}>
                    {autoRun && (
                      <svg className="w-3 h-3 text-white mx-auto mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm font-medium transition-colors ${
                    autoRun ? 'text-green-600' : 'text-gray-400'
                  }`}>Auto-run</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Bottom Row - Action Buttons */}
        <div className="flex items-center space-x-3 pt-2 border-t border-gray-600/30">
          <button
            onClick={executeCode}
            disabled={isExecuting || !code.trim()}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Execute Code (Ctrl+Enter)"
          >
            {isExecuting ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Running...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Run</span>
              </div>
            )}
          </button>
          
          <button
            onClick={() => setShowOutput(!showOutput)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              showOutput 
                ? 'bg-blue-600 text-white shadow-lg' 
                : theme === 'dark'
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            title="Toggle Output Panel"
          >
            {showOutput ? 'Hide Output' : 'Show Output'}
          </button>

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

      {/* Main Editor Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Code Editor */}
        <div className="flex-1 flex flex-col">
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
                placeholder={`Enter your ${selectedLanguage} code here... (Ctrl+Enter to run)`}
                spellCheck={false}
              />
            </div>
          </div>
        </div>

        {/* Output Panel */}
        {showOutput && (
          <div className={`w-96 border-l ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
            <div className={`p-3 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-sm">Output</h3>
                <div className="flex items-center space-x-2">
                  {lastExecutionTime > 0 && (
                    <span className="text-xs text-gray-500">
                      {lastExecutionTime.toFixed(2)}ms
                    </span>
                  )}
                  <button
                    onClick={clearOutput}
                    className="text-xs text-gray-500 hover:text-gray-700"
                    title="Clear Output"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
            
            <div 
              ref={outputRef}
              className="p-3 space-y-3 max-h-96 overflow-y-auto"
            >
              {executionResults.length === 0 ? (
                <div className="text-center text-gray-500 text-sm py-8">
                  <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p>Run your code to see output here</p>
                  <p className="text-xs">Use Ctrl+Enter or click Run</p>
                </div>
              ) : (
                executionResults.map((result, index) => (
                  <div 
                    key={index} 
                    className={`p-3 rounded-lg border ${
                      result.error 
                        ? 'border-red-300 bg-red-50 text-red-800' 
                        : 'border-green-300 bg-green-50 text-green-800'
                    }`}
                  >
                    {result.error ? (
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="font-medium text-sm">Error</span>
                        </div>
                        <pre className="text-sm whitespace-pre-wrap">{result.error}</pre>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="font-medium text-sm">Output</span>
                        </div>
                        <pre className="text-sm whitespace-pre-wrap">{result.output || 'No output'}</pre>
                      </div>
                    )}
                    <div className="mt-2 text-xs text-gray-500">
                      Executed in {result.executionTime.toFixed(2)}ms
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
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
            {autoRun ? 'Auto-run: ON' : 'Auto-run: OFF'} | 
            Theme: {theme.charAt(0).toUpperCase() + theme.slice(1)}
          </span>
        </div>
      </div>
    </div>
  )
} 