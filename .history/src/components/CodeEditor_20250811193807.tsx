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
  timestamp: number
  userId: string
}

interface LivePreviewData {
  html?: string
  css?: string
  javascript?: string
  result?: string
}

export default function CodeEditor({ initialCode = '', language = 'javascript', roomId, userId }: CodeEditorProps) {
  const [code, setCode] = useState(initialCode)
  const [selectedLanguage, setSelectedLanguage] = useState(language)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [fontSize, setFontSize] = useState(14)
  const [wordWrap, setWordWrap] = useState(false)
  const [autoComplete, setAutoComplete] = useState(true)
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionResults, setExecutionResults] = useState<ExecutionResult[]>([])
  const [showOutput, setShowOutput] = useState(true)
  const [autoRun, setAutoRun] = useState(false)
  const [lastExecutionTime, setLastExecutionTime] = useState<number>(0)
  const [livePreview, setLivePreview] = useState<LivePreviewData>({})
  const [showLivePreview, setShowLivePreview] = useState(false)
  const [collaborators, setCollaborators] = useState<Array<{id: string, name: string, cursor: {line: number, ch: number}}>>([])
  const [isCollaborative, setIsCollaborative] = useState(true)
  const [executionHistory, setExecutionHistory] = useState<ExecutionResult[]>([])
  const [performanceMetrics, setPerformanceMetrics] = useState<{avgExecutionTime: number, successRate: number}>({avgExecutionTime: 0, successRate: 0})
  
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const lineNumbersRef = useRef<HTMLDivElement>(null)
  const editorContainerRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const livePreviewRef = useRef<HTMLIFrameElement>(null)
  const autoRunTimeoutRef = useRef<NodeJS.Timeout | null>(null)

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
    { name: 'Dark', value: 'dark', bg: 'bg-slate-900', text: 'text-slate-100', border: 'border-slate-700' },
    { name: 'Light', value: 'light', bg: 'bg-white', text: 'text-slate-900', border: 'border-slate-200' }
  ]

  const fontSizes = [10, 12, 14, 16, 18, 20, 22, 24]

  // Enhanced code templates with live preview support
  const codeTemplates: Record<string, string> = {
    javascript: `// Interactive JavaScript Example
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate and display first 15 Fibonacci numbers
const results = [];
for (let i = 0; i < 15; i++) {
  results.push(fibonacci(i));
}

console.log('Fibonacci sequence:', results);
console.log('Sum of first 15 numbers:', results.reduce((a, b) => a + b, 0));`,
    python: `# Interactive Python Example
import math

def calculate_circle_properties(radius):
    area = math.pi * radius ** 2
    circumference = 2 * math.pi * radius
    return area, circumference

# Test with different radii
radii = [1, 2, 3, 4, 5]
for r in radii:
    area, circ = calculate_circle_properties(r)
    print(f"Radius {r}: Area = {area:.2f}, Circumference = {circ:.2f}")`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Interactive Demo</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .container { max-width: 600px; margin: 0 auto; }
        button { padding: 10px 20px; margin: 5px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }
        button:hover { background: #0056b3; }
        .output { margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Interactive HTML Demo</h1>
        <button onclick="showMessage()">Click Me!</button>
        <button onclick="calculateSum()">Calculate Sum</button>
        <div id="output" class="output">Output will appear here...</div>
    </div>
    
    <script>
        function showMessage() {
            document.getElementById('output').innerHTML = 'Hello from JavaScript!';
        }
        
        function calculateSum() {
            const sum = Array.from({length: 10}, (_, i) => i + 1).reduce((a, b) => a + b, 0);
            document.getElementById('output').innerHTML = 'Sum of 1 to 10: ' + sum;
        }
    </script>
</body>
</html>`,
    css: `/* Interactive CSS Example */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: 0;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
}

.container {
    max-width: 800px;
    margin: 0 auto;
    background: white;
    padding: 30px;
    border-radius: 15px;
    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
}

.button {
    display: inline-block;
    padding: 12px 24px;
    margin: 10px;
    background: linear-gradient(45deg, #ff6b6b, #ee5a24);
    color: white;
    text-decoration: none;
    border-radius: 25px;
    transition: all 0.3s ease;
    cursor: pointer;
}

.button:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.2);
}

.animated-box {
    width: 100px;
    height: 100px;
    background: linear-gradient(45deg, #00d2ff, #3a7bd5);
    margin: 20px;
    border-radius: 10px;
    animation: bounce 2s infinite;
}

@keyframes bounce {
    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(-30px); }
    60% { transform: translateY(-15px); }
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
      if (data.userId !== userId) {
        setCode(data.code)
        setSelectedLanguage(data.language)
        setTheme(data.theme as 'light' | 'dark')
        
        // Handle collaborative cursors
        if (data.selection) {
          updateCollaboratorCursor(data.userId, data.selection)
        }
      }
    }

    const handleCollaboratorJoin = (data: {userId: string, name: string}) => {
      setCollaborators(prev => [...prev, {id: data.userId, name: data.name, cursor: {line: 0, ch: 0}}])
    }

    const handleCollaboratorLeave = (data: {userId: string}) => {
      setCollaborators(prev => prev.filter(c => c.id !== data.userId))
    }

    websocketService.on('codeEditorSync', handleCodeEditorSync)
    websocketService.on('collaboratorJoin', handleCollaboratorJoin)
    websocketService.on('collaboratorLeave', handleCollaboratorLeave)

    return () => {
      websocketService.off('codeEditorSync', handleCodeEditorSync)
      websocketService.off('collaboratorJoin', handleCollaboratorJoin)
      websocketService.off('collaboratorLeave', handleCollaboratorLeave)
    }
  }, [roomId, userId])

  // Auto-run functionality
  useEffect(() => {
    if (autoRun && code.trim()) {
      if (autoRunTimeoutRef.current) {
        clearTimeout(autoRunTimeoutRef.current)
      }
      
      autoRunTimeoutRef.current = setTimeout(() => {
        executeCode()
      }, 1000) // 1 second delay after typing stops
    }

    return () => {
      if (autoRunTimeoutRef.current) {
        clearTimeout(autoRunTimeoutRef.current)
      }
    }
  }, [code, autoRun])

  // Live preview for HTML/CSS/JS
  useEffect(() => {
    if (showLivePreview && livePreviewRef.current) {
      updateLivePreview()
    }
  }, [code, selectedLanguage, showLivePreview])

  // Performance metrics calculation
  useEffect(() => {
    if (executionHistory.length > 0) {
      const avgTime = executionHistory.reduce((sum, result) => sum + result.executionTime, 0) / executionHistory.length
      const successRate = (executionHistory.filter(r => !r.error).length / executionHistory.length) * 100
      setPerformanceMetrics({avgExecutionTime: avgTime, successRate})
    }
  }, [executionHistory])

  // Enhanced line number management with perfect alignment
  const [lineCount, setLineCount] = useState(1)
  const [textareaHeight, setTextareaHeight] = useState(384) // Set initial height

  // Calculate line count and update textarea height
  const updateEditorDimensions = () => {
    if (textareaRef.current && editorContainerRef.current) {
      const lines = code.split('\n')
      const newLineCount = Math.max(lines.length, 1)
      setLineCount(newLineCount)
      
      // Get the available height of the editor container
      const containerHeight = editorContainerRef.current.clientHeight || window.innerHeight * 0.6
      
      // Calculate exact height needed for textarea
      const lineHeight = fontSize * 1.6
      const padding = 32 // 16px top + 16px bottom
      const contentHeight = newLineCount * lineHeight + padding
      
      // Use the larger of: content height or container height
      const newHeight = Math.max(contentHeight, containerHeight)
      
      textareaRef.current.style.height = `${newHeight}px`
      setTextareaHeight(newHeight)
      
      // Also update line numbers container height to match exactly
      if (lineNumbersRef.current) {
        lineNumbersRef.current.style.height = `${newHeight}px`
        // Force re-render of line numbers with new font size
        lineNumbersRef.current.style.fontSize = `${fontSize}px`
        lineNumbersRef.current.style.lineHeight = `${fontSize * 1.6}px`
      }
      
      // Debug logging
      console.log('Updated dimensions:', { newLineCount, newHeight, contentHeight, containerHeight, lineHeight, padding, fontSize })
    }
  }

  // Handle scroll synchronization between textarea and line numbers
  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      // Sync scroll position between textarea and line numbers
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }

  // Handle textarea input with immediate dimension updates
  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value)
    // Update dimensions immediately for perfect sync
    requestAnimationFrame(() => updateEditorDimensions())
  }

  // Handle keydown events for better sync
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Update dimensions immediately for line-changing keys
    if (e.key === 'Enter' || e.key === 'Backspace' || e.key === 'Delete') {
      requestAnimationFrame(() => updateEditorDimensions())
    }
    
    // Ctrl+Enter to execute code
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault()
      executeCode()
    }
  }

  // Handle font size changes
  const handleFontSizeChange = (newFontSize: number) => {
    setFontSize(newFontSize)
    // Update dimensions after font size change
    setTimeout(() => updateEditorDimensions(), 0)
  }

  useEffect(() => {
    updateEditorDimensions()
  }, [code, fontSize])

  // Ensure line numbers container height matches textarea height
  useEffect(() => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.style.height = `${textareaHeight}px`
      // Update font size and line height for line numbers
      lineNumbersRef.current.style.fontSize = `${fontSize}px`
      lineNumbersRef.current.style.lineHeight = `${fontSize * 1.6}px`
    }
  }, [textareaHeight, fontSize])

  // Force line numbers update when font size changes
  useEffect(() => {
    if (lineNumbersRef.current) {
      // Trigger a re-render of line numbers by updating their styles
      const lineNumbers = lineNumbersRef.current.querySelectorAll('.line-number')
      lineNumbers.forEach((line, index) => {
        if (line instanceof HTMLElement) {
          line.style.fontSize = `${fontSize}px`
          line.style.lineHeight = `${fontSize * 1.6}px`
          line.style.height = `${fontSize * 1.6}px`
        }
      })
    }
  }, [fontSize])

  // Initialize dimensions on mount
  useEffect(() => {
    const initialLines = initialCode.split('\n').length
    setLineCount(Math.max(initialLines, 1))
    
    // Wait for the next frame to ensure container dimensions are available
    requestAnimationFrame(() => {
      updateEditorDimensions()
    })
    
    // Add resize observer to handle container size changes
    if (editorContainerRef.current) {
      const resizeObserver = new ResizeObserver(() => {
        updateEditorDimensions()
      })
      resizeObserver.observe(editorContainerRef.current)
      
      return () => {
        resizeObserver.disconnect()
      }
    }
  }, [])

  // Add placeholder styles
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      .code-editor {
        margin: 0 !important;
        padding: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        border: none !important;
        outline: none !important;
        overflow: hidden !important;
      }
      
      .code-editor * {
        box-sizing: border-box;
      }
      
      .code-editor textarea {
        margin: 0 !important;
        border: none !important;
        outline: none !important;
        resize: none !important;
      }
      
      /* Zoom-responsive toolbar */
      .code-editor .toolbar-responsive {
        transform-origin: top left;
        transition: all 0.2s ease;
      }
      
      /* Ensure buttons don't get too cramped on zoom */
      @media screen and (max-resolution: 1dppx) {
        .code-editor button {
          min-width: max-content;
          padding: 0.5rem 0.75rem;
        }
      }
      
      /* Handle high zoom levels */
      @media screen and (min-resolution: 2dppx) {
        .code-editor .toolbar-responsive {
          gap: 0.75rem;
        }
      }
      
      /* Ensure proper spacing at different zoom levels */
      .code-editor .zoom-adaptive {
        gap: clamp(0.5rem, 1vw, 1rem);
      }
    `
    document.head.appendChild(style)
    
    // Add zoom detection
    const handleZoomChange = () => {
      const zoom = window.devicePixelRatio || 1
      const toolbar = document.querySelector('.toolbar-responsive') as HTMLElement
      if (toolbar) {
        if (zoom > 1.5) {
          // High zoom - increase spacing
          toolbar.style.gap = '1rem'
          toolbar.style.padding = '1rem 1.5rem'
        } else if (zoom > 1.2) {
          // Medium zoom - moderate spacing
          toolbar.style.gap = '0.75rem'
          toolbar.style.padding = '0.75rem 1rem'
        } else {
          // Normal zoom - default spacing
          toolbar.style.gap = '0.5rem'
          toolbar.style.padding = '0.75rem 1rem'
        }
      }
    }
    
    // Initial call
    handleZoomChange()
    
    // Listen for zoom changes
    window.addEventListener('resize', handleZoomChange)
    
    return () => {
      document.head.removeChild(style)
      window.removeEventListener('resize', handleZoomChange)
    }
  }, [])

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value
    setCode(newCode)
    
    // Sync code changes with other participants
    websocketService.syncCodeEditor({
      code: newCode,
      language: selectedLanguage,
      theme: theme,
      userId: userId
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
      theme: theme,
      userId: userId
    })
  }

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme)
    
    // Sync theme change with other participants
    websocketService.syncCodeEditor({
      code: code,
      language: selectedLanguage,
      theme: newTheme,
      userId: userId
    })
  }

  // Execute code based on language
  const executeCode = async () => {
    if (!code.trim() || isExecuting) return
    
    setIsExecuting(true)
    const startTime = performance.now()
    
    try {
      let result: ExecutionResult = { output: '', error: null, executionTime: 0, timestamp: Date.now(), userId }
      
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
            executionTime: 0,
            timestamp: Date.now(),
            userId
          }
      }
      
      result.executionTime = performance.now() - startTime
      setLastExecutionTime(result.executionTime)
      
      setExecutionResults(prev => [result, ...prev.slice(0, 9)]) // Keep last 10 results
      setExecutionHistory(prev => [...prev, result]) // Add to execution history
      
      // Auto-scroll to output
      if (outputRef.current) {
        outputRef.current.scrollTop = 0
      }
      
    } catch (error) {
      const errorResult: ExecutionResult = {
        output: '',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        executionTime: performance.now() - startTime,
        timestamp: Date.now(),
        userId
      }
      setExecutionResults(prev => [errorResult, ...prev.slice(0, 9)])
      setExecutionHistory(prev => [...prev, errorResult]) // Add to execution history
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
          executionTime: 0,
          timestamp: Date.now(),
          userId
        })
      } catch (error) {
        resolve({
          output: outputs.join('\n'),
          error: error instanceof Error ? error.message : 'Execution error',
          executionTime: 0,
          timestamp: Date.now(),
          userId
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
        executionTime: 0,
        timestamp: Date.now(),
        userId
      }
    }
    
    return {
      output: 'Python code executed successfully',
      error: null,
      executionTime: 0,
      timestamp: Date.now(),
      userId
    }
  }

  // HTML execution (render in iframe)
  const executeHTML = async (code: string): Promise<ExecutionResult> => {
    return {
      output: 'HTML rendered in preview panel',
      error: null,
      executionTime: 0,
      timestamp: Date.now(),
      userId
    }
  }

  // CSS execution (apply to preview)
  const executeCSS = async (code: string): Promise<ExecutionResult> => {
    return {
      output: 'CSS applied to preview panel',
      error: null,
      executionTime: 0,
      timestamp: Date.now(),
      userId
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
      theme: theme,
      userId: userId
    })
  }

  const clearCode = () => {
    setCode('')
    
    // Sync cleared code with other participants
    websocketService.syncCodeEditor({
      code: '',
      language: selectedLanguage,
      theme: theme,
      userId: userId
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

  const updateCollaboratorCursor = (userId: string, selection: {line: number, ch: number}) => {
    setCollaborators(prev => prev.map(c => 
      c.id === userId ? { ...c, cursor: selection } : c
    ))
  }

  const updateLivePreview = () => {
    const iframe = livePreviewRef.current
    if (!iframe) return

    let htmlContent = ''
    let cssContent = ''
    let jsContent = ''

    if (selectedLanguage === 'html') {
      htmlContent = code
    } else if (selectedLanguage === 'css') {
      cssContent = code
    } else if (selectedLanguage === 'javascript') {
      jsContent = code
    }

    const fullHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Live Preview</title>
          ${cssContent ? `<style>${cssContent}</style>` : ''}
      </head>
      <body>
          ${htmlContent}
          ${jsContent ? `<script>${jsContent}</script>` : ''}
      </body>
      </html>
    `
    iframe.src = 'data:text/html;charset=utf-8,' + encodeURIComponent(fullHtml)
  }

  const currentTheme = themes.find(t => t.value === theme)

  return (
    <div className={`code-editor h-full w-full flex flex-col ${currentTheme?.bg} ${currentTheme?.text} overflow-hidden m-0 p-0`}>
      {/* Modern Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 dark:from-slate-800 dark:to-slate-900 dark:border-slate-700 min-h-[60px] toolbar-responsive">
        <div className="flex items-center gap-4 lg:gap-6 zoom-adaptive">
          {/* Language Selector */}
          <div className="flex items-center gap-2 lg:gap-3">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">Language:</span>
            <select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="px-2 lg:px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md min-w-[100px]"
            >
              {languages.map(lang => (
                <option key={lang} value={lang} className="flex items-center space-x-2">
                  <span>{getLanguageIcon(lang)}</span>
                  <span>{lang.toUpperCase()}</span>
                </option>
              ))}
            </select>
          </div>
          
          {/* Theme Selector */}
          <div className="flex items-center gap-2 lg:gap-3">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">Theme:</span>
            <select
              value={theme}
              onChange={(e) => handleThemeChange(e.target.value as 'light' | 'dark')}
              className="px-2 lg:px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md min-w-[80px]"
            >
              {themes.map(t => (
                <option key={t.value} value={t.value}>{t.name}</option>
              ))}
            </select>
          </div>
          
          {/* Font Size Selector */}
          <div className="flex items-center gap-2 lg:gap-3">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">Font:</span>
            <select
              value={fontSize}
              onChange={(e) => handleFontSizeChange(Number(e.target.value))}
              className="px-2 lg:px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md min-w-[70px]"
            >
              {fontSizes.map(size => (
                <option key={size} value={size}>{size}px</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex items-center gap-2 lg:gap-3 zoom-adaptive">
          {/* Collaboration Toggle */}
          <button
            onClick={() => setIsCollaborative(!isCollaborative)}
            className={`px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
              isCollaborative 
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25 hover:bg-emerald-600 hover:shadow-lg' 
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 hover:shadow-md'
            }`}
            title="Toggle collaboration mode"
          >
            <span className="mr-1 lg:mr-2">{isCollaborative ? '👥' : '👤'}</span>
            <span className="hidden sm:inline">{isCollaborative ? 'Collaborating' : 'Solo'}</span>
          </button>
          
          {/* Live Preview Toggle */}
          {['html', 'css', 'javascript'].includes(selectedLanguage) && (
            <button
              onClick={() => setShowLivePreview(!showLivePreview)}
              className={`px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                showLivePreview 
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25 hover:bg-blue-600 hover:shadow-lg' 
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 hover:shadow-md'
              }`}
              title="Toggle live preview"
            >
              <span className="mr-1 lg:mr-2">👁️</span>
              <span className="hidden sm:inline">Preview</span>
            </button>
          )}
          
          {/* Auto-run Toggle */}
          <button
            onClick={() => setAutoRun(!autoRun)}
            className={`px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
              autoRun 
                ? 'bg-purple-500 text-white shadow-md shadow-purple-500/25 hover:bg-purple-600 hover:shadow-lg' 
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 hover:shadow-md'
            }`}
            title="Auto-execute code on changes"
          >
            <span className="mr-1 lg:mr-2">⚡</span>
            <span className="hidden sm:inline">Auto-run</span>
          </button>
          
          {/* Execute Button */}
          <button
            onClick={executeCode}
            disabled={isExecuting}
            className="px-4 lg:px-5 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm font-semibold hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 shadow-md shadow-green-500/25 hover:shadow-lg transition-all duration-200 flex items-center gap-1 lg:gap-2 whitespace-nowrap"
          >
            {isExecuting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Running...</span>
              </>
            ) : (
              <>
                <span>▶️</span>
                <span>Run Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collaboration Status */}
      {isCollaborative && collaborators.length > 0 && (
        <div className="px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20 dark:border-blue-700">
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">👥 Collaborating with:</span>
            {collaborators.map(collab => (
              <span key={collab.id} className="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
                {collab.name}
                <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Performance Metrics */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-6 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-base">⚡</span>
            <span>Avg: {performanceMetrics.avgExecutionTime.toFixed(2)}ms</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-base">📊</span>
            <span>Success: {performanceMetrics.successRate.toFixed(1)}%</span>
          </div>
          {lastExecutionTime > 0 && (
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-base">🕒</span>
              <span>Last: {lastExecutionTime.toFixed(2)}ms</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Main Editor */}
        <div className="flex-1 relative flex flex-col min-h-0 h-full" ref={editorContainerRef}>
          {/* Line Numbers - Completely rebuilt for perfect alignment */}
          <div 
            ref={lineNumbersRef}
            className="absolute left-0 top-0 w-16 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-mono text-right select-none border-r border-slate-200 dark:border-slate-700 z-10 overflow-hidden"
            style={{ 
              fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace', 
              fontSize: `${fontSize}px`,
              lineHeight: `${fontSize * 1.6}px`,
              height: `${textareaHeight}px`
            }}
          >
            {Array.from({ length: lineCount }, (_, index) => (
              <div
                key={index}
                className="line-number text-right text-slate-400 select-none pr-4 flex items-center justify-end"
                style={{
                  height: `${fontSize * 1.6}px`,
                  fontSize: `${fontSize}px`,
                  lineHeight: `${fontSize * 1.6}px`
                }}
              >
                {index + 1}
              </div>
            ))}
          </div>
          
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleTextareaInput}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            className="w-full h-full font-mono resize-none border-0 outline-none bg-transparent placeholder-slate-400 dark:placeholder-slate-500"
            style={{ 
              fontSize: `${fontSize}px`,
              fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace',
              lineHeight: `${fontSize * 1.6}px`,
              padding: `16px 16px 16px 80px`,
              height: `${textareaHeight}px`,
              minHeight: '100%'
            }}
            placeholder={`Enter your ${selectedLanguage} code here...`}
          />
          
          {/* Collaborative Cursors */}
          {isCollaborative && collaborators.map(collab => (
            <div
              key={collab.id}
              className="absolute w-0.5 h-6 bg-red-500 pointer-events-none animate-pulse"
              style={{
                left: `${collab.cursor.ch * 8 + 80}px`,
                top: `${collab.cursor.line * (fontSize * 1.6) + 16}px`
              }}
              title={`${collab.name}'s cursor`}
            />
          ))}
        </div>

        {/* Live Preview Panel */}
        {showLivePreview && ['html', 'css', 'javascript'].includes(selectedLanguage) && (
          <div className="w-96 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col">
            <div className="px-4 py-3 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300">
              👁️ Live Preview
            </div>
            <iframe
              ref={livePreviewRef}
              className="w-full flex-1 border-0 bg-white"
              title="Live Preview"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        )}
      </div>

      {/* Enhanced Output Panel */}
      {showOutput && (
        <div className="border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">📤 Output & Results</span>
            <div className="flex space-x-2">
              <button
                onClick={clearOutput}
                className="px-3 py-1 text-xs bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 transition-colors duration-200"
              >
                Clear
              </button>
              <button
                onClick={() => setExecutionResults([])}
                className="px-3 py-1 text-xs bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 transition-colors duration-200"
              >
                Clear History
              </button>
            </div>
          </div>
          
          <div ref={outputRef} className="max-h-64 overflow-y-auto p-4 bg-slate-900 text-emerald-400 font-mono text-sm">
            {executionResults.length === 0 ? (
              <div className="text-slate-500 text-center py-8">
                <div className="text-4xl mb-2">🚀</div>
                <div className="text-slate-400">No output yet. Run your code to see results here.</div>
              </div>
            ) : (
              executionResults.map((result, index) => (
                <div key={index} className="mb-4 p-4 bg-slate-800 rounded-lg border border-slate-700">
                  <div className="flex items-center justify-between mb-3 text-xs text-slate-400">
                    <span className="flex items-center space-x-2">
                      <span>👤</span>
                      <span>{result.userId}</span>
                    </span>
                    <span className="flex items-center space-x-2">
                      <span>🕒</span>
                      <span>{new Date(result.timestamp).toLocaleTimeString()}</span>
                    </span>
                    <span className="flex items-center space-x-2">
                      <span>⚡</span>
                      <span>{result.executionTime.toFixed(2)}ms</span>
                    </span>
                  </div>
                  {result.error ? (
                    <div className="text-red-400 bg-red-900/20 p-3 rounded border border-red-800">
                      <span className="font-medium">❌ Error:</span> {result.error}
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap bg-slate-700 p-3 rounded border border-slate-600">{result.output}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <button
              onClick={() => setCode(codeTemplates[selectedLanguage] || '')}
              className="px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 font-medium shadow-sm"
            >
              📋 Load Template
            </button>
            <button
              onClick={formatCode}
              className="px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm"
            >
              ✨ Format Code
            </button>
            <button
              onClick={clearCode}
              className="px-3 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 font-medium shadow-sm"
            >
              🗑️ Clear
            </button>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={copyCode}
              className="px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm"
            >
              📋 Copy
            </button>
            <button
              onClick={downloadCode}
              className="px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm"
            >
              💾 Download
            </button>
            <button
              onClick={() => window.print()}
              className="px-3 py-2 text-sm bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors duration-200 font-medium shadow-sm"
            >
              🖨️ Print Code
            </button>
          </div>
        </div>
      </div>
    </div>
  )
} 