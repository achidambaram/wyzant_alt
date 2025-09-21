'use client'

import { useState, useRef, useEffect } from 'react'

interface CodeEditorProps {
  initialCode?: string
  language?: string
}

export default function CodeEditor({ initialCode = '', language = 'javascript' }: CodeEditorProps) {
  const [code, setCode] = useState(initialCode)
  const [selectedLanguage, setSelectedLanguage] = useState(language)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [fontSize, setFontSize] = useState(14)
  const [lineNumbers, setLineNumbers] = useState(true)
  const [wordWrap, setWordWrap] = useState(false)
  const [autoComplete, setAutoComplete] = useState(true)
  
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const lineNumbersRef = useRef<HTMLDivElement>(null)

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
    javascript: `// JavaScript Example
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate first 10 Fibonacci numbers
for (let i = 0; i < 10; i++) {
  console.log(fibonacci(i));
}`,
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

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
    }
  }, [code])

  useEffect(() => {
    if (textareaRef.current && lineNumbersRef.current) {
      const lineCount = code.split('\n').length
      lineNumbersRef.current.innerHTML = Array.from({ length: lineCount }, (_, i) => i + 1)
        .map(num => `<div class="text-right text-gray-500 select-none">${num}</div>`)
        .join('')
    }
  }, [code])

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value)
  }

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang)
    if (codeTemplates[lang]) {
      setCode(codeTemplates[lang])
    }
  }

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme)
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
  }

  const clearCode = () => {
    setCode('')
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      alert('Code copied to clipboard!')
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
      {/* Toolbar */}
      <div className={`border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'} p-3`}>
        <div className="flex items-center space-x-4 flex-wrap">
          {/* Language Selection */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Language:</span>
            <select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className={`border rounded px-2 py-1 text-sm ${
                theme === 'dark' 
                  ? 'border-gray-600 bg-gray-700 text-gray-100' 
                  : 'border-gray-300 bg-white text-gray-900'
              }`}
            >
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {getLanguageIcon(lang)} {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Selection */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Theme:</span>
            <div className="flex space-x-1">
              {themes.map((themeOption) => (
                <button
                  key={themeOption.value}
                  onClick={() => handleThemeChange(themeOption.value as 'light' | 'dark')}
                  className={`px-3 py-1 rounded text-sm transition-colors ${
                    theme === themeOption.value
                      ? 'bg-blue-600 text-white'
                      : theme === 'dark'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {themeOption.name}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Size:</span>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className={`border rounded px-2 py-1 text-sm ${
                theme === 'dark' 
                  ? 'border-gray-600 bg-gray-700 text-gray-100' 
                  : 'border-gray-300 bg-white text-gray-900'
              }`}
            >
              {fontSizes.map((size) => (
                <option key={size} value={size}>
                  {size}px
                </option>
              ))}
            </select>
          </div>

          {/* Options */}
          <div className="flex items-center space-x-2">
            <label className="flex items-center space-x-1">
              <input
                type="checkbox"
                checked={lineNumbers}
                onChange={(e) => setLineNumbers(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-600">Line Numbers</span>
            </label>
            <label className="flex items-center space-x-1">
              <input
                type="checkbox"
                checked={wordWrap}
                onChange={(e) => setWordWrap(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-600">Word Wrap</span>
            </label>
            <label className="flex items-center space-x-1">
              <input
                type="checkbox"
                checked={autoComplete}
                onChange={(e) => setAutoComplete(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-600">Auto-complete</span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={formatCode}
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              title="Format Code"
            >
              Format
            </button>
            <button
              onClick={copyCode}
              className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
              title="Copy Code"
            >
              Copy
            </button>
            <button
              onClick={downloadCode}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
              title="Download Code"
            >
              Download
            </button>
            <button
              onClick={clearCode}
              className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              title="Clear Code"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Code Editor */}
      <div className="flex-1 flex overflow-hidden">
        {/* Line Numbers */}
        {lineNumbers && (
          <div 
            ref={lineNumbersRef}
            className={`w-12 p-2 text-xs border-r ${
              theme === 'dark' 
                ? 'border-gray-700 bg-gray-800' 
                : 'border-gray-200 bg-gray-50'
            } overflow-y-auto`}
          />
        )}
        
        {/* Code Textarea */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleCodeChange}
            className={`w-full h-full p-4 resize-none focus:outline-none font-mono ${
              theme === 'dark' 
                ? 'bg-gray-900 text-gray-100' 
                : 'bg-white text-gray-900'
            }`}
            style={{ 
              fontSize: `${fontSize}px`,
              whiteSpace: wordWrap ? 'pre-wrap' : 'pre'
            }}
            placeholder={`Enter your ${selectedLanguage} code here...`}
            spellCheck={false}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className={`border-t p-2 text-xs ${
        theme === 'dark' 
          ? 'border-gray-700 bg-gray-800' 
          : 'border-gray-200 bg-gray-50'
      }`}>
        <div className="flex items-center justify-between">
          <span>
            Language: {selectedLanguage.charAt(0).toUpperCase() + selectedLanguage.slice(1)} | 
            Lines: {code.split('\n').length} | 
            Characters: {code.length}
          </span>
          <span>
            {autoComplete ? 'Auto-complete: ON' : 'Auto-complete: OFF'} | 
            Theme: {theme.charAt(0).toUpperCase() + theme.slice(1)}
          </span>
        </div>
      </div>
    </div>
  )
} 