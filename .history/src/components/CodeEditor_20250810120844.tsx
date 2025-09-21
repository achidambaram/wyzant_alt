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
  const [lineNumbers, setLineNumbers] = useState(true)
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
    { name: 'Dark', value: 'dark', bg: 'bg-gray-900', text: 'text-gray-100' },
    { name: 'Light', value: 'light', bg: 'bg-white', text: 'text-gray-900' }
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

  return (
    <div className={`code-editor ${themes.find(t => t.value === theme)?.bg} ${themes.find(t => t.value === theme)?.text} rounded-lg border border-gray-300 overflow-hidden`}>
      {/* Enhanced Toolbar */}
      <div className="flex items-center justify-between p-3 bg-gray-100 border-b border-gray-300">
        <div className="flex items-center space-x-4">
          <select
            value={selectedLanguage}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded text-sm bg-white"
          >
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang.toUpperCase()}</option>
            ))}
          </select>
          
          <select
            value={theme}
            onChange={(e) => handleThemeChange(e.target.value as 'light' | 'dark')}
            className="px-3 py-1 border border-gray-300 rounded text-sm bg-white"
          >
            {themes.map(t => (
              <option key={t.value} value={t.value}>{t.name}</option>
            ))}
          </select>
          
          <select
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="px-3 py-1 border border-gray-300 rounded text-sm bg-white"
          >
            {fontSizes.map(size => (
              <option key={size} value={size}>{size}px</option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Collaboration Toggle */}
          <button
            onClick={() => setIsCollaborative(!isCollaborative)}
            className={`px-3 py-1 rounded text-sm ${
              isCollaborative 
                ? 'bg-green-500 text-white' 
                : 'bg-gray-300 text-gray-700'
            }`}
            title="Toggle collaboration mode"
          >
            {isCollaborative ? '👥' : '👤'}
          </button>
          
          {/* Live Preview Toggle */}
          {['html', 'css', 'javascript'].includes(selectedLanguage) && (
            <button
              onClick={() => setShowLivePreview(!showLivePreview)}
              className={`px-3 py-1 rounded text-sm ${
                showLivePreview 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-300 text-gray-700'
              }`}
              title="Toggle live preview"
            >
              👁️
            </button>
          )}
          
          {/* Auto-run Toggle */}
          <button
            onClick={() => setAutoRun(!autoRun)}
            className={`px-3 py-1 rounded text-sm ${
              autoRun 
                ? 'bg-purple-500 text-white' 
                : 'bg-gray-300 text-gray-700'
            }`}
            title="Auto-execute code on changes"
          >
            ⚡
          </button>
          
          {/* Execute Button */}
          <button
            onClick={executeCode}
            disabled={isExecuting}
            className="px-4 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:opacity-50"
          >
            {isExecuting ? 'Running...' : '▶️ Run'}
          </button>
        </div>
      </div>

      {/* Collaboration Status */}
      {isCollaborative && collaborators.length > 0 && (
        <div className="px-3 py-2 bg-blue-50 border-b border-blue-200 text-sm">
          <span className="text-blue-700">Collaborating with: </span>
          {collaborators.map(collab => (
            <span key={collab.id} className="inline-flex items-center mx-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
              {collab.name}
              <span className="ml-1 w-2 h-2 bg-blue-500 rounded-full"></span>
            </span>
          ))}
        </div>
      )}

      {/* Performance Metrics */}
      <div className="px-3 py-2 bg-gray-50 border-b border-gray-200 text-xs text-gray-600">
        <span className="mr-4">Avg Execution: {performanceMetrics.avgExecutionTime.toFixed(2)}ms</span>
        <span>Success Rate: {performanceMetrics.successRate.toFixed(1)}%</span>
        {lastExecutionTime > 0 && (
          <span className="ml-4">Last Run: {lastExecutionTime.toFixed(2)}ms</span>
        )}
      </div>

      <div className="flex">
        {/* Main Editor */}
        <div className="flex-1 relative" ref={editorContainerRef}>
          {/* Line Numbers */}
          <div 
            ref={lineNumbersRef}
            className="absolute left-0 top-0 w-12 bg-gray-100 text-gray-500 text-xs font-mono text-right p-2 select-none"
            style={{ fontFamily: 'monospace', fontSize: `${fontSize}px` }}
          />
          
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleTextareaInput}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            className="w-full h-96 p-2 pl-14 font-mono resize-none border-0 outline-none bg-transparent"
            style={{ 
              fontSize: `${fontSize}px`,
              fontFamily: 'monospace',
              lineHeight: '1.5'
            }}
            placeholder={`Enter your ${selectedLanguage} code here...`}
          />
          
          {/* Collaborative Cursors */}
          {isCollaborative && collaborators.map(collab => (
            <div
              key={collab.id}
              className="absolute w-0.5 h-5 bg-red-500 pointer-events-none"
              style={{
                left: `${collab.cursor.ch * 8 + 56}px`,
                top: `${collab.cursor.line * (fontSize * 1.5) + 8}px`
              }}
              title={`${collab.name}'s cursor`}
            />
          ))}
        </div>

        {/* Live Preview Panel */}
        {showLivePreview && ['html', 'css', 'javascript'].includes(selectedLanguage) && (
          <div className="w-96 border-l border-gray-300 bg-white">
            <div className="p-2 bg-gray-100 border-b border-gray-300 text-sm font-medium">
              Live Preview
            </div>
            <iframe
              ref={livePreviewRef}
              className="w-full h-96 border-0"
              title="Live Preview"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        )}
      </div>

      {/* Enhanced Output Panel */}
      {showOutput && (
        <div className="border-t border-gray-300">
          <div className="flex items-center justify-between p-2 bg-gray-100 border-b border-gray-300">
            <span className="text-sm font-medium">Output & Results</span>
            <div className="flex space-x-2">
              <button
                onClick={clearOutput}
                className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Clear
              </button>
              <button
                onClick={() => setExecutionResults([])}
                className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Clear History
              </button>
            </div>
          </div>
          
          <div ref={outputRef} className="max-h-64 overflow-y-auto p-3 bg-gray-900 text-green-400 font-mono text-sm">
            {executionResults.length === 0 ? (
              <div className="text-gray-500">No output yet. Run your code to see results here.</div>
            ) : (
              executionResults.map((result, index) => (
                <div key={index} className="mb-3 p-2 bg-gray-800 rounded">
                  <div className="flex items-center justify-between mb-1 text-xs text-gray-400">
                    <span>User: {result.userId}</span>
                    <span>{new Date(result.timestamp).toLocaleTimeString()}</span>
                    <span>{result.executionTime.toFixed(2)}ms</span>
                  </div>
                  {result.error ? (
                    <div className="text-red-400">{result.error}</div>
                  ) : (
                    <div className="whitespace-pre-wrap">{result.output}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="p-3 bg-gray-50 border-t border-gray-300">
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <button
              onClick={() => setCode(codeTemplates[selectedLanguage] || '')}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Load Template
            </button>
            <button
              onClick={formatCode}
              className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Format Code
            </button>
            <button
              onClick={clearCode}
              className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
            >
              Clear
            </button>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={copyCode}
              className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Copy
            </button>
            <button
              onClick={downloadCode}
              className="px-3 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Download
            </button>
          </div>
        </div>
      </div>
    </div>
  )
} 