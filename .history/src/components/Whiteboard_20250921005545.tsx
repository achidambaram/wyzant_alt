'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import 'katex/dist/katex.min.css'
import { InlineMath, BlockMath } from 'react-katex'
import { websocketService } from '@/lib/websocket'

interface WhiteboardProps {
  roomId: string
  userId: string
  userName?: string
}

type Tool = 'pen' | 'highlighter' | 'eraser' | 'text' | 'math' | 'select'

interface TextElement {
  id: string
  text: string
  x: number
  y: number
  color: string
  fontSize: number
  fontFamily: string
  isEditing: boolean
  width: number
  height: number
  // Rich text properties
  isBold: boolean
  isItalic: boolean
  isUnderline: boolean
  isStrikethrough: boolean
  textAlign: 'left' | 'center' | 'right' | 'justify'
  textShadow: {
    enabled: boolean
    color: string
    blur: number
    offsetX: number
    offsetY: number
  }
  outline: {
    enabled: boolean
    color: string
    width: number
  }
  glow: {
    enabled: boolean
    color: string
    blur: number
  }
  // List properties
  isList: boolean
  listType: 'bullet' | 'numbered' | 'none'
  listLevel: number
  listItems: string[]
}

interface MathElement {
  id: string
  latex: string
  x: number
  y: number
  color: string
  fontSize: number
  isEditing: boolean
  width: number
  height: number
  // Math properties
  displayMode: boolean // inline vs display mode
  error: string | null
}

interface ImageElement {
  id: string
  src: string
  x: number
  y: number
  width: number
  height: number
  originalWidth: number
  originalHeight: number
  isSelected: boolean
}

interface WhiteboardState {
  paths: Array<{
    tool: Tool
    color: string
    width: number
    points: Array<{ x: number; y: number }>
  }>
  textElements: TextElement[]
  mathElements: MathElement[]
  imageElements: ImageElement[]
}

interface GraphPaper {
  enabled: boolean
  gridSize: number
  gridColor: string
  gridOpacity: number
  showAxes: boolean
  axesColor: string
  snapToGrid: boolean
}

interface Calculator {
  isOpen: boolean
  expression: string
  result: string
  history: Array<{ expression: string; result: string; timestamp: Date }>
}

interface SmartFeatures {
  // Handwriting Recognition
  handwritingRecognition: {
    enabled: boolean
    isProcessing: boolean
    confidence: number
    recognizedText: string
    language: 'en' | 'es' | 'fr' | 'de' | 'ja' | 'zh'
  }
  
  // Shape Recognition
  shapeRecognition: {
    enabled: boolean
    isProcessing: boolean
    detectedShapes: Array<{
      id: string
      type: 'circle' | 'rectangle' | 'triangle' | 'line' | 'arrow' | 'polygon'
      confidence: number
      pathId: string
      perfectShape: boolean
    }>
    autoPerfect: boolean
  }
  
  // AI Suggestions
  aiSuggestions: {
    enabled: boolean
    suggestions: Array<{
      id: string
      type: 'tool' | 'color' | 'style' | 'layout' | 'content'
      message: string
      confidence: number
      action: () => void
    }>
    lastUpdated: Date
  }
  
  // Enhanced Auto-save
  autoSave: {
    enabled: boolean
    interval: number // seconds
    cloudBackup: boolean
    versionHistory: Array<{
      id: string
      timestamp: Date
      description: string
      data: WhiteboardState
      size: number
    }>
    maxVersions: number
    lastCloudSync: Date
    syncStatus: 'idle' | 'syncing' | 'success' | 'error'
  }
}

export default function Whiteboard({ roomId, userId, userName }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentTool, setCurrentTool] = useState<Tool>('pen')
  const [currentColor, setCurrentColor] = useState('#000000')
  const [currentWidth, setCurrentWidth] = useState(2)
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false)
  
  // Rich text properties state
  const [currentFont, setCurrentFont] = useState('Arial, sans-serif')
  const [currentFontSize, setCurrentFontSize] = useState(16)
  const [isBold, setIsBold] = useState(false)
  const [isItalic, setIsItalic] = useState(false)
  const [isUnderline, setIsUnderline] = useState(false)
  const [isStrikethrough, setIsStrikethrough] = useState(false)
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left')
  
  // Text color and highlight state
  const [textColor, setTextColor] = useState('#000000')
  const [highlightColor, setHighlightColor] = useState('transparent')
  const [isTextColorPickerOpen, setIsTextColorPickerOpen] = useState(false)
  const [isHighlightColorPickerOpen, setIsHighlightColorPickerOpen] = useState(false)
  
  // List properties state
  const [isList, setIsList] = useState(false)
  const [listType, setListType] = useState<'bullet' | 'numbered' | 'none'>('none')
  const [listLevel, setListLevel] = useState(0)
  
  // Graph paper state
  const [graphPaper, setGraphPaper] = useState<GraphPaper>({
    enabled: false,
    gridSize: 20,
    gridColor: '#E5E7EB',
    gridOpacity: 0.3,
    showAxes: true,
    axesColor: '#6B7280',
    snapToGrid: false
  })
  
  // Calculator state
  const [calculator, setCalculator] = useState<Calculator>({
    isOpen: false,
    expression: '',
    result: '',
    history: []
  })
  
  // Smart Features state
  const [smartFeatures, setSmartFeatures] = useState<SmartFeatures>({
    // Handwriting Recognition
    handwritingRecognition: {
      enabled: true, // Always enabled
      isProcessing: false,
      confidence: 0,
      recognizedText: '',
      language: 'en'
    },
    
    // Shape Recognition
    shapeRecognition: {
      enabled: true, // Always enabled
      isProcessing: false,
      detectedShapes: [],
      autoPerfect: true
    },
    
    // AI Suggestions
    aiSuggestions: {
      enabled: true, // Always enabled
      suggestions: [],
      lastUpdated: new Date()
    },
    
    // Enhanced Auto-save
    autoSave: {
      enabled: true,
      interval: 30, // 30 seconds
      cloudBackup: true, // Always enabled
      versionHistory: [],
      maxVersions: 10,
      lastCloudSync: new Date(),
      syncStatus: 'idle'
    }
  })
  
  const [paths, setPaths] = useState<Array<{
    tool: Tool
    color: string
    width: number
    points: Array<{ x: number; y: number }>
  }>>([])
  const [textElements, setTextElements] = useState<TextElement[]>([])
  const [isTextMode, setIsTextMode] = useState(false)
  const [editingTextId, setEditingTextId] = useState<string | null>(null)
  const [hoveredTextId, setHoveredTextId] = useState<string | null>(null)
  
  // Math elements state
  const [mathElements, setMathElements] = useState<MathElement[]>([])
  
  // Image elements state
  const [imageElements, setImageElements] = useState<ImageElement[]>([])
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const [dragImageData, setDragImageData] = useState<string | null>(null)
  
  // Auto-save functionality
  const [lastSaved, setLastSaved] = useState<Date>(new Date())
  const [autoSaveInterval, setAutoSaveInterval] = useState<NodeJS.Timeout | null>(null)
  
  // Undo/Redo system
  const [undoStack, setUndoStack] = useState<Array<WhiteboardState>>([])
  const [redoStack, setRedoStack] = useState<Array<WhiteboardState>>([])

  // Selection state
  const [selectedElements, setSelectedElements] = useState<{
    text: string[]
    math: string[]
    image: string[]
  }>({
    text: [],
    math: [],
    image: []
  })

  // WebSocket synchronization
  useEffect(() => {
    const handleWhiteboardSync = (data: any) => {
      if (data.userId !== userId) {
        console.log('Received whiteboard sync:', data)
        
        switch (data.action) {
          case 'draw':
            if (data.path) {
              setPaths(prev => [...prev, data.path])
            }
            break
          case 'addText':
            if (data.textElement) {
              setTextElements(prev => [...prev, data.textElement])
            }
            break
          case 'addMath':
            if (data.mathElement) {
              setMathElements(prev => [...prev, data.mathElement])
            }
            break
          case 'clear':
            setPaths([])
            setTextElements([])
            setMathElements([])
            setImageElements([])
            break
          case 'undo':
            // Handle undo from other participant
            break
        }
      }
    }

    // Subscribe to whiteboard events
    websocketService.subscribeToWhiteboard(roomId, handleWhiteboardSync)

    return () => {
      websocketService.unsubscribeFromWhiteboard(roomId)
    }
  }, [roomId, userId])

  // Sync drawing actions to other participants
  const syncDrawingAction = useCallback((action: string, data: any) => {
    const syncData = {
      action,
      ...data,
      roomId,
      userId,
      timestamp: Date.now()
    }
    
    console.log('Syncing whiteboard action:', syncData)
    websocketService.syncWhiteboard(syncData)
  }, [roomId, userId])

  // Canvas refs
  const textElementRef = useRef<HTMLInputElement>(null)
  const mathElementRef = useRef<HTMLTextAreaElement>(null)

  // Save current state to undo stack (only when needed)
  const saveToUndoStack = useCallback(() => {
    // Only save if there are actual changes
    if (paths.length > 0 || textElements.length > 0 || mathElements.length > 0 || imageElements.length > 0) {
      setUndoStack(prev => [...prev, { 
        paths: [...paths], 
        textElements: [...textElements],
        mathElements: [...mathElements],
        imageElements: [...imageElements]
      }])
      // Clear redo stack when new action is performed
      setRedoStack([])
      console.log('State saved to undo stack')
    }
  }, [paths, textElements, mathElements, imageElements])

  // Undo function
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return
    
    const lastState = undoStack[undoStack.length - 1]
    const newUndoStack = undoStack.slice(0, -1)
    
    // Save current state to redo stack
    setRedoStack(prev => [...prev, { 
      paths: [...paths], 
      textElements: [...textElements],
      mathElements: [...mathElements],
      imageElements: [...imageElements]
    }])
    
    // Restore previous state
    setPaths(lastState.paths)
    setTextElements(lastState.textElements)
    setMathElements(lastState.mathElements)
    setImageElements(lastState.imageElements)
    setUndoStack(newUndoStack)
    
    console.log('Undo performed. Undo stack:', newUndoStack.length, 'Redo stack:', redoStack.length + 1)
  }, [undoStack, redoStack, paths, textElements, mathElements, imageElements])

  // Redo function
  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return
    
    const nextState = redoStack[redoStack.length - 1]
    const newRedoStack = redoStack.slice(0, -1)
    
    // Save current state to undo stack
    setUndoStack(prev => [...prev, { 
      paths: [...paths], 
      textElements: [...textElements],
      mathElements: [...mathElements],
      imageElements: [...imageElements]
    }])
    
    // Restore next state
    setPaths(nextState.paths)
    setTextElements(nextState.textElements)
    setMathElements(nextState.mathElements)
    setImageElements(nextState.imageElements)
    setRedoStack(newRedoStack)
    
    console.log('Redo performed. Undo stack:', undoStack.length + 1, 'Redo stack:', newRedoStack.length)
  }, [redoStack, undoStack, paths, textElements, mathElements, imageElements])

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
    '#FFA500', '#800080', '#008000', '#FFC0CB', '#A52A2A', '#808080', '#FFFFFF'
  ]

  // Google Fonts integration
  const fonts = [
    { name: 'Arial', value: 'Arial, sans-serif' },
    { name: 'Times New Roman', value: 'Times New Roman, serif' },
    { name: 'Courier New', value: 'Courier New, monospace' },
    { name: 'Georgia', value: 'Georgia, serif' },
    { name: 'Verdana', value: 'Verdana, sans-serif' },
    { name: 'Helvetica', value: 'Helvetica, sans-serif' },
    { name: 'Comic Sans MS', value: 'Comic Sans MS, cursive' },
    { name: 'Impact', value: 'Impact, sans-serif' },
    { name: 'Tahoma', value: 'Tahoma, sans-serif' },
    { name: 'Trebuchet MS', value: 'Trebuchet MS, sans-serif' },
    // Google Fonts (web-safe fallbacks)
    { name: 'Roboto', value: 'Roboto, Arial, sans-serif' },
    { name: 'Open Sans', value: 'Open Sans, Arial, sans-serif' },
    { name: 'Lato', value: 'Lato, Arial, sans-serif' },
    { name: 'Poppins', value: 'Poppins, Arial, sans-serif' },
    { name: 'Montserrat', value: 'Montserrat, Arial, sans-serif' },
    { name: 'Source Sans Pro', value: 'Source Sans Pro, Arial, sans-serif' },
    { name: 'Raleway', value: 'Raleway, Arial, sans-serif' },
    { name: 'Ubuntu', value: 'Ubuntu, Arial, sans-serif' },
    { name: 'Playfair Display', value: 'Playfair Display, Georgia, serif' },
    { name: 'Merriweather', value: 'Merriweather, Georgia, serif' }
  ]

  // Font sizes for better typography
  const fontSizes = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72, 96]

  const tools: Array<{id: Tool, name: string, icon: string}> = [
    { id: 'pen', name: 'Pen', icon: '✏️' },
    { id: 'highlighter', name: 'Highlighter', icon: '🖍️' },
    { id: 'eraser', name: 'Eraser', icon: '🧽' },
    { id: 'text', name: 'Text', icon: 'T' },
    { id: 'math', name: 'Math', icon: '∑' },
    { id: 'select', name: 'Select', icon: '👆' }
  ]

  // Additional tools for advanced features
  const additionalTools = [
    { id: 'graph-paper', name: 'Graph Paper', icon: '📐', action: () => setGraphPaper(prev => ({ ...prev, enabled: !prev.enabled })) },
    { id: 'calculator', name: 'Calculator', icon: '🧮', action: () => setCalculator(prev => ({ ...prev, isOpen: !prev.isOpen })) },
    { id: 'list', name: 'Lists', icon: '📝', action: () => setIsList(!isList) }
  ]

  // Graph paper rendering function
  const renderGraphPaper = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    if (!graphPaper.enabled) return

    const { gridSize, gridColor, gridOpacity, showAxes, axesColor } = graphPaper
    
    ctx.save()
    
    // Set grid properties
    ctx.strokeStyle = gridColor
    ctx.lineWidth = 0.5
    ctx.globalAlpha = gridOpacity
    
    // Draw vertical grid lines
    for (let x = 0; x <= canvas.width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
      ctx.stroke()
    }
    
    // Draw horizontal grid lines
    for (let y = 0; y <= canvas.height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
      ctx.stroke()
    }
    
    // Draw axes if enabled
    if (showAxes) {
      ctx.strokeStyle = axesColor
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.8
      
      // X-axis
      ctx.beginPath()
      ctx.moveTo(0, canvas.height / 2)
      ctx.lineTo(canvas.width, canvas.height / 2)
      ctx.stroke()
      
      // Y-axis
      ctx.beginPath()
      ctx.moveTo(canvas.width / 2, 0)
      ctx.lineTo(canvas.width / 2, canvas.height)
      ctx.stroke()
      
      // Axis labels
      ctx.fillStyle = axesColor
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('0', canvas.width / 2, canvas.height / 2 + 15)
    }
    
    ctx.restore()
  }, [graphPaper])

  // Calculator functions
  const calculateResult = useCallback((expression: string): string => {
    try {
      // Replace mathematical symbols with JavaScript equivalents
      let processedExpression = expression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, Math.PI.toString())
        .replace(/e/g, Math.E.toString())
        .replace(/√/g, 'Math.sqrt')
        .replace(/sin/g, 'Math.sin')
        .replace(/cos/g, 'Math.cos')
        .replace(/tan/g, 'Math.tan')
        .replace(/log/g, 'Math.log10')
        .replace(/ln/g, 'Math.log')
        .replace(/\^/g, '**')
      
      // Evaluate the expression
      const result = eval(processedExpression)
      
      // Format result
      if (Number.isInteger(result)) {
        return result.toString()
      } else {
        return result.toFixed(8).replace(/\.?0+$/, '')
      }
    } catch (error) {
      return 'Error'
    }
  }, [])

  const addToCalculatorHistory = useCallback((expression: string, result: string) => {
    setCalculator(prev => ({
      ...prev,
      history: [
        { expression, result, timestamp: new Date() },
        ...prev.history.slice(0, 9) // Keep last 10 entries
      ]
    }))
  }, [])

  const handleCalculatorInput = useCallback((input: string) => {
    if (input === '=') {
      const result = calculateResult(calculator.expression)
      if (result !== 'Error') {
        addToCalculatorHistory(calculator.expression, result)
        setCalculator(prev => ({ ...prev, result }))
      }
    } else if (input === 'C') {
      setCalculator(prev => ({ ...prev, expression: '', result: '' }))
    } else if (input === '⌫') {
      setCalculator(prev => ({ ...prev, expression: prev.expression.slice(0, -1) }))
    } else {
      setCalculator(prev => ({ ...prev, expression: prev.expression + input }))
    }
  }, [calculator.expression, calculateResult, addToCalculatorHistory])

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Set initial canvas style
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [])

  // Mouse event handlers
  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return { x: 0, y: 0 }
    
    const rect = canvasRef.current.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e)
    
    console.log('Mouse down:', { tool: currentTool, pos, isDrawing })
    
    // Clear selection when clicking on empty space
    if (currentTool === 'select') {
      clearSelection()
    }
    
    // Check if clicking on existing text element
    const clickedText = textElements.find(text => {
      const textWidth = text.width > 0 ? text.width : text.text.length * (text.fontSize * 0.6)
      const textHeight = text.height > 0 ? text.height : text.fontSize
      return pos.x >= text.x && 
             pos.x <= text.x + textWidth && 
             pos.y >= text.y && 
             pos.y <= text.y + textHeight
    })
    
    if (clickedText) {
      if (currentTool === 'select') {
        // Select/deselect text element
        selectElement('text', clickedText.id)
        return
      } else {
        // Clicked on existing text - start editing
        startEditingText(clickedText.id)
        return
      }
    }

    // Check if clicking on existing math element
    const clickedMath = mathElements.find(math => {
      const mathWidth = math.width > 0 ? math.width : math.latex.length * (math.fontSize * 0.6)
      const mathHeight = math.fontSize
      return pos.x >= math.x && 
             pos.x <= math.x + mathWidth && 
             pos.y >= math.y && 
             pos.y <= math.y + mathHeight
    })
    
    if (clickedMath) {
      if (currentTool === 'select') {
        // Select/deselect math element
        selectElement('math', clickedMath.id)
        return
      } else {
        // Open math editor
        setEditingTextId(clickedMath.id)
        return
      }
    }

    // Check if clicking on existing image element
    const clickedImage = imageElements.find(image => {
      return pos.x >= image.x && 
             pos.x <= image.x + image.width && 
             pos.y >= image.y && 
             pos.y <= image.y + image.height
    })
    
    if (clickedImage) {
      if (currentTool === 'select') {
        // Select/deselect image element
        selectElement('image', clickedImage.id)
        return
      } else {
        // Toggle image selection (legacy behavior)
        setImageElements(prev => prev.map(img => ({
          ...img,
          isSelected: img.id === clickedImage.id ? !img.isSelected : false
        })))
        return
      }
    }
    
    if (currentTool === 'select') return

    if (currentTool === 'text') {
      // Create new text element at click position
      const newTextElement: TextElement = {
        id: Date.now().toString(),
        text: 'Click to edit',
        x: pos.x,
        y: pos.y,
        color: currentColor,
        fontSize: currentFontSize,
        fontFamily: currentFont,
        isEditing: false,
        width: 0,
        height: 0,
        // Rich text properties
        isBold: isBold,
        isItalic: isItalic,
        isUnderline: isUnderline,
        isStrikethrough: isStrikethrough,
        textAlign: textAlign,
        textShadow: { enabled: false, color: 'transparent', blur: 0, offsetX: 0, offsetY: 0 },
        outline: { enabled: false, color: 'transparent', width: 0 },
        glow: { enabled: false, color: 'transparent', blur: 0 },
        // List properties
        isList: isList,
        listType: listType,
        listLevel: listLevel,
        listItems: isList ? ['Click to edit'] : []
      }
      
      setTextElements(prev => [...prev, newTextElement])
      setEditingTextId(newTextElement.id)
      
      // Sync text element creation to other participants
      syncDrawingAction('addText', {
        textElement: newTextElement
      })
      
      return
    }

    if (currentTool === 'math') {
      // Create new math element at click position
      const newMathElement: MathElement = {
        id: Date.now().toString(),
        latex: 'x^2 + y^2 = r^2',
        x: pos.x,
        y: pos.y,
        color: currentColor,
        fontSize: currentFontSize,
        isEditing: false,
        width: 120, // Default width for math elements
        height: currentFontSize + 20, // Default height
        // Math properties
        displayMode: false,
        error: null
      }
      
      setMathElements(prev => [...prev, newMathElement])
      setEditingTextId(newMathElement.id) // Open editor immediately
      console.log('Created math element:', newMathElement)
      
      // Sync math element creation to other participants
      syncDrawingAction('addMath', {
        mathElement: newMathElement
      })
      
      return
    }

    if (currentTool === 'eraser') {
      // For eraser, we don't create a new path - we'll erase existing content
      console.log('Started erasing at:', pos)
      setIsDrawing(true)
      return
    }

    // Create new path for drawing tools
    console.log('Starting to draw with tool:', currentTool)
    setIsDrawing(true)
    const newPath = {
      tool: currentTool,
      color: currentColor,
      width: currentTool === 'highlighter' ? Math.max(currentWidth, 8) : currentWidth,
      points: [pos]
    }

    // Don't save to undo stack for every drawing action - only save when stopping
    setPaths(prev => [...prev, newPath])
    console.log('Started drawing:', newPath)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || currentTool === 'select') return
    
    const pos = getMousePos(e)
    
    if (currentTool === 'eraser') {
      // Erase any content that intersects with the current eraser position
      const eraserRadius = Math.max(currentWidth, 10)
      
      console.log('🧽 Erasing at position:', pos, 'with radius:', eraserRadius)
      
      // Erase paths
      setPaths(prev => {
        const beforeCount = prev.length
        const newPaths = prev.filter(path => {
          // Check if any point in this path is close to the eraser position
          return !path.points.some(point => {
            const distance = Math.sqrt(
              Math.pow(point.x - pos.x, 2) + Math.pow(point.y - pos.y, 2)
            )
            return distance < eraserRadius
          })
        })
        const afterCount = newPaths.length
        if (beforeCount !== afterCount) {
          console.log(`🧽 Erased ${beforeCount - afterCount} paths`)
        }
        return newPaths
      })
      
      // Erase text elements
      setTextElements(prev => {
        const beforeCount = prev.length
        const newTexts = prev.filter(text => {
          const textWidth = text.width > 0 ? text.width : text.text.length * (text.fontSize * 0.6)
          const textHeight = text.height > 0 ? text.height : text.fontSize
          
          // Check if eraser intersects with text bounding box
          const textLeft = text.x - 4
          const textRight = text.x + textWidth + 4
          const textTop = text.y - 4
          const textBottom = text.y + textHeight + 4
          
          return !(pos.x >= textLeft && pos.x <= textRight && 
                   pos.y >= textTop && pos.y <= textBottom)
        })
        const afterCount = newTexts.length
        if (beforeCount !== afterCount) {
          console.log(`🧽 Erased ${beforeCount - afterCount} text elements`)
        }
        return newTexts
      })
      
      // Erase math elements
      setMathElements(prev => {
        const beforeCount = prev.length
        const newMaths = prev.filter(math => {
          const mathWidth = math.width > 0 ? math.width : math.latex.length * (math.fontSize * 0.6)
          const mathHeight = math.fontSize
          
          // Check if eraser intersects with math bounding box
          const mathLeft = math.x - 4
          const mathRight = math.x + mathWidth + 4
          const mathTop = math.y - 4
          const mathBottom = math.y + mathHeight + 4
          
          return !(pos.x >= mathLeft && pos.x <= mathRight && 
                   pos.y >= mathTop && pos.y <= mathBottom)
        })
        const afterCount = newMaths.length
        if (beforeCount !== afterCount) {
          console.log(`🧽 Erased ${beforeCount - afterCount} math elements`)
        }
        return newMaths
      })
      
      // Erase image elements
      setImageElements(prev => {
        const beforeCount = prev.length
        const newImages = prev.filter(image => {
          // Check if eraser intersects with image bounding box
          const imageLeft = image.x - 2
          const imageRight = image.x + image.width + 2
          const imageTop = image.y - 2
          const imageBottom = image.y + image.height + 2
          
          return !(pos.x >= imageLeft && pos.x <= imageRight && 
                   pos.y >= imageTop && pos.y <= imageBottom)
        })
        const afterCount = newImages.length
        if (beforeCount !== afterCount) {
          console.log(`🧽 Erased ${beforeCount - afterCount} image elements`)
        }
        return newImages
      })
      
      return
    }
    
    // Add points to drawing paths
    setPaths(prev => {
      if (prev.length === 0) return prev
      
      const newPaths = [...prev]
      const lastPath = newPaths[newPaths.length - 1]
      
      if (lastPath) {
        lastPath.points.push(pos)
        console.log('Added point to path:', pos, 'Total points:', lastPath.points.length)
        
        // Sync drawing action to other participants
        syncDrawingAction('draw', {
          path: lastPath,
          point: pos
        })
      }
      
      return newPaths
    })
  }

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e)
    
    // Check if hovering over text element
    const hoveredText = textElements.find(text => {
      const textWidth = text.width > 0 ? text.width : text.text.length * (text.fontSize * 0.6)
      const textHeight = text.height > 0 ? text.height : text.fontSize
      return pos.x >= text.x && 
             pos.x <= text.x + textWidth && 
             pos.y >= text.y && 
             pos.y <= text.y + textHeight
    })
    
    setHoveredTextId(hoveredText?.id || null)
  }

  const handleMouseUp = () => {
    if (!isDrawing) return
    
    setIsDrawing(false)

    // Save state when drawing is completed (only if we actually drew something)
    if (currentTool === 'pen' || currentTool === 'highlighter') {
      const lastPath = paths[paths.length - 1]
      if (lastPath && lastPath.points.length > 1) {
        saveToUndoStack()
        console.log('Drawing completed, state saved')
        
        // Trigger smart features analysis (always active)
        recognizeHandwriting(lastPath.points)
        recognizeShapes(lastPath.points)
      }
    }
    
    if (currentTool === 'eraser') {
      console.log('Stopped erasing. Remaining paths:', paths.length)
      // Save state after erasing is completed
      saveToUndoStack()
    } else {
      console.log('Stopped drawing. Total paths:', paths.length)
    }
  }

  // Text tool functions
  const addText = () => {
    // Save current state before adding text
    saveToUndoStack()
    
    const newTextElement: TextElement = {
      id: Date.now().toString(),
      text: 'Click to edit',
      x: 100,
      y: 100,
      color: textColor, // Use selected text color instead of drawing color
      fontSize: currentFontSize,
      fontFamily: currentFont,
      isEditing: false,
      width: 0,
      height: 0,
      // Rich text properties
      isBold: isBold,
      isItalic: isItalic,
      isUnderline: isUnderline,
      isStrikethrough: isStrikethrough,
      textAlign: textAlign,
      textShadow: { enabled: false, color: 'transparent', blur: 0, offsetX: 0, offsetY: 0 },
      outline: { enabled: false, color: 'transparent', width: 0 },
      glow: { enabled: false, color: 'transparent', blur: 0 },
      // List properties
      isList: false,
      listType: 'none',
      listLevel: 0,
      listItems: []
    }
    
    setTextElements(prev => [...prev, newTextElement])
    setEditingTextId(newTextElement.id)
    setIsTextMode(false)
    console.log('Added text:', newTextElement)
  }

  const startEditingText = (textId: string) => {
    setEditingTextId(textId)
    setCurrentTool('text') // Switch to text tool when editing
  }

  const updateText = (textId: string, newText: string) => {
    if (newText.trim()) {
      // Save current state before updating text
      saveToUndoStack()
      
      setTextElements(prev => prev.map(text => 
        text.id === textId 
          ? { ...text, text: newText, isEditing: false }
          : text
      ))
      setEditingTextId(null)
      console.log('Updated text:', textId, newText)
    }
  }

  const cancelText = () => {
    setEditingTextId(null)
    setIsTextMode(false)
    // Reset editing state for all text elements
    setTextElements(prev => prev.map(text => ({ ...text, isEditing: false })))
  }

  const deleteText = (textId: string) => {
    // Save current state before deleting text
    saveToUndoStack()
    
    setTextElements(prev => prev.filter(text => text.id !== textId))
    if (editingTextId === textId) {
      setEditingTextId(null)
    }
  }

  // Redraw everything when paths change
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Debug logging to track state changes
    console.log('🔄 Redrawing canvas:', {
      paths: paths.length,
      textElements: textElements.length,
      mathElements: mathElements.length,
      imageElements: imageElements.length,
      timestamp: new Date().toISOString()
    })

    // Only clear and redraw if there's content or if it's the first render
    const hasContent = paths.length > 0 || textElements.length > 0 || mathElements.length > 0 || imageElements.length > 0
    
    if (hasContent || !canvas.dataset.initialized) {
      // Clear canvas
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Mark as initialized
      canvas.dataset.initialized = 'true'
    } else {
      // If no content, just return without clearing
      return
    }

    // Draw graph paper first (background)
    renderGraphPaper(ctx, canvas)

    // Draw all paths
    paths.forEach(path => {
      if (path.points.length < 2) return

      // Set up the drawing context
      ctx.lineWidth = path.width
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = path.color

      if (path.tool === 'highlighter') {
        ctx.globalAlpha = 0.4
      } else {
        ctx.globalAlpha = 1.0
      }

      // Draw the path
      ctx.beginPath()
      ctx.moveTo(path.points[0].x, path.points[0].y)
      
      for (let i = 1; i < path.points.length; i++) {
        ctx.lineTo(path.points[i].x, path.points[i].y)
      }
      
      ctx.stroke()

      // Reset global alpha
      ctx.globalAlpha = 1.0
    })

    // Draw eraser indicator if eraser tool is active
    if (currentTool === 'eraser' && isDrawing) {
      ctx.save()
      ctx.strokeStyle = '#FF0000'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.globalAlpha = 0.7
      
      // Get the last mouse position for eraser indicator
      const lastPath = paths[paths.length - 1]
      if (lastPath && lastPath.points.length > 0) {
        const lastPoint = lastPath.points[lastPath.points.length - 1]
        const eraserRadius = Math.max(currentWidth, 10)
        
        ctx.beginPath()
        ctx.arc(lastPoint.x, lastPoint.y, eraserRadius, 0, 2 * Math.PI)
        ctx.stroke()
      }
      
      ctx.restore()
    }

    // Draw all text elements
    textElements.forEach(textElement => {
      // Calculate text dimensions for better click detection
      let fontWeight = 'normal'
      let fontStyle = 'normal'
      let textDecoration = 'none'
      
      if (textElement.isBold) fontWeight = 'bold'
      if (textElement.isItalic) fontStyle = 'italic'
      if (textElement.isUnderline) textDecoration = 'underline'
      if (textElement.isStrikethrough) textDecoration = 'line-through'
      
      ctx.font = `${fontWeight} ${fontStyle} ${textElement.fontSize}px ${textElement.fontFamily}`
      const textMetrics = ctx.measureText(textElement.text)
      const textWidth = textMetrics.width
      const textHeight = textElement.fontSize
      
      // Check if this text is being edited
      const isEditing = editingTextId === textElement.id
      const isHovered = hoveredTextId === textElement.id
      const isSelected = selectedElements.text.includes(textElement.id)
      
      // Calculate text position based on alignment
      let textX = textElement.x
      if (textElement.textAlign === 'center') {
        textX = textElement.x - textWidth / 2
      } else if (textElement.textAlign === 'right') {
        textX = textElement.x - textWidth
      }
      
      // Draw text background and border like Wyzant
      if (isEditing) {
        // Editing state - blue background and border
        ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'
        ctx.fillRect(textElement.x - 6, textElement.y - 6, textWidth + 12, textHeight + 8)
        ctx.strokeStyle = '#3B82F6'
        ctx.lineWidth = 2
        ctx.strokeRect(textElement.x - 6, textElement.y - 6, textWidth + 12, textHeight + 8)
      } else if (isSelected) {
        // Selected state - green background and border
        ctx.fillStyle = 'rgba(34, 197, 94, 0.1)'
        ctx.fillRect(textElement.x - 6, textElement.y - 6, textWidth + 12, textHeight + 8)
        ctx.strokeStyle = '#22C55E'
        ctx.lineWidth = 3
        ctx.strokeRect(textElement.x - 6, textElement.y - 6, textWidth + 12, textHeight + 8)
      } else {
        // Normal state - clean white background with blue border
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
        ctx.fillRect(textElement.x - 4, textElement.y - 4, textWidth + 8, textHeight + 4)
        
        // Blue border like Wyzant
        ctx.strokeStyle = isHovered ? '#1E40AF' : '#3B82F6'
        ctx.lineWidth = isHovered ? 2 : 1
        ctx.strokeRect(textElement.x - 4, textElement.y - 4, textWidth + 8, textHeight + 4)
      }
      
      // Draw highlight color if set (before text)
      if (highlightColor !== 'transparent') {
        ctx.fillStyle = highlightColor
        ctx.globalAlpha = 0.3
        ctx.fillRect(textElement.x - 2, textElement.y - 2, textWidth + 4, textHeight + 4)
        ctx.globalAlpha = 1.0
      }
      
      // Draw glow effect if enabled
      if (textElement.glow.enabled) {
        ctx.shadowColor = textElement.glow.color
        ctx.shadowBlur = textElement.glow.blur
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
      }
      
      // Draw outline if enabled
      if (textElement.outline.enabled) {
        ctx.strokeStyle = textElement.outline.color
        ctx.lineWidth = textElement.outline.width
        ctx.strokeText(textElement.text, textX, textElement.y)
      }
      
      // Draw shadow if enabled
      if (textElement.textShadow.enabled) {
        ctx.shadowColor = textElement.textShadow.color
        ctx.shadowBlur = textElement.textShadow.blur
        ctx.shadowOffsetX = textElement.textShadow.offsetX
        ctx.shadowOffsetY = textElement.textShadow.offsetY
      }
      
      // Draw the main text
      ctx.fillStyle = textElement.color
      ctx.textBaseline = 'top'
      ctx.textAlign = textElement.textAlign as CanvasTextAlign
      ctx.fillText(textElement.text, textX, textElement.y)
      
      // Draw underline if enabled
      if (textElement.isUnderline) {
        ctx.strokeStyle = textElement.color
        ctx.lineWidth = Math.max(1, textElement.fontSize / 20)
        ctx.beginPath()
        ctx.moveTo(textX, textElement.y + textElement.fontSize + 2)
        ctx.lineTo(textX + textWidth, textElement.y + textElement.fontSize + 2)
        ctx.stroke()
      }
      
      // Draw list formatting if enabled
      if (textElement.isList && textElement.listItems.length > 0) {
        const listX = textX - 20
        const listY = textElement.y + textElement.fontSize / 2
        
        textElement.listItems.forEach((item, index) => {
          const itemY = textElement.y + (index * (textElement.fontSize + 4))
          
          if (textElement.listType === 'bullet') {
            // Draw bullet point
            ctx.fillStyle = textElement.color
            ctx.beginPath()
            ctx.arc(listX, listY + (index * (textElement.fontSize + 4)), 3, 0, 2 * Math.PI)
            ctx.fill()
          } else if (textElement.listType === 'numbered') {
            // Draw number
            ctx.fillStyle = textElement.color
            ctx.font = `${textElement.fontSize * 0.8}px ${textElement.fontFamily}`
            ctx.textAlign = 'right'
            ctx.fillText(`${index + 1}.`, listX - 5, itemY)
            ctx.textAlign = textElement.textAlign as CanvasTextAlign
          }
        })
      }
      
      // Reset shadow and other effects
      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = 0
    })

    // Draw all math elements
    mathElements.forEach(mathElement => {
      // For now, render LaTeX as plain text with special styling
      ctx.font = `${mathElement.fontSize}px 'Courier New', monospace`
      ctx.fillStyle = mathElement.color
      ctx.textBaseline = 'top'
      ctx.textAlign = 'left'
      
      const isSelected = selectedElements.math.includes(mathElement.id)
      
      // Draw math background
      if (isSelected) {
        // Selected state - green background and border
        ctx.fillStyle = 'rgba(34, 197, 94, 0.1)'
        ctx.fillRect(mathElement.x - 6, mathElement.y - 6, mathElement.width + 12, mathElement.fontSize + 12)
        ctx.strokeStyle = '#22C55E'
        ctx.lineWidth = 3
        ctx.strokeRect(mathElement.x - 6, mathElement.y - 6, mathElement.width + 12, mathElement.fontSize + 12)
      } else {
        // Normal state - light cream background
        ctx.fillStyle = 'rgba(255, 248, 220, 0.9)'
        ctx.fillRect(mathElement.x - 4, mathElement.y - 4, mathElement.width + 8, mathElement.fontSize + 8)
        
        // Draw math border
        ctx.strokeStyle = '#8B4513' // Saddle brown border
        ctx.lineWidth = 2
        ctx.strokeRect(mathElement.x - 4, mathElement.y - 4, mathElement.width + 8, mathElement.fontSize + 8)
      }
      
      // Draw the LaTeX text
      ctx.fillStyle = mathElement.color
      ctx.fillText(mathElement.latex, mathElement.x, mathElement.y)
      
      // Add math symbol indicator
      ctx.fillStyle = '#8B4513'
      ctx.font = '12px Arial'
      ctx.fillText('∑', mathElement.x - 20, mathElement.y)
    })

    // Draw all image elements
    imageElements.forEach(imageElement => {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, imageElement.x, imageElement.y, imageElement.width, imageElement.height)
        
        // Draw selection border if image is selected
        if (imageElement.isSelected || selectedElements.image.includes(imageElement.id)) {
          ctx.strokeStyle = selectedElements.image.includes(imageElement.id) ? '#22C55E' : '#3B82F6'
          ctx.lineWidth = selectedElements.image.includes(imageElement.id) ? 3 : 3
          ctx.setLineDash([5, 5])
          ctx.strokeRect(imageElement.x - 2, imageElement.y - 2, imageElement.width + 4, imageElement.height + 4)
          ctx.setLineDash([]) // Reset line dash
        }
      }
      img.src = imageElement.src
    })
  }, [paths, textElements, mathElements, imageElements, hoveredTextId, editingTextId, currentTool, isDrawing, currentWidth, selectedElements])

  // Calculate text dimensions when text elements change
  useEffect(() => {
    if (!canvasRef.current) return
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    textElements.forEach(textElement => {
      if (textElement.width === 0 || textElement.height === 0) {
        ctx.font = `${textElement.fontSize}px ${textElement.fontFamily}`
        const textMetrics = ctx.measureText(textElement.text)
        const textWidth = textMetrics.width
        const textHeight = textElement.fontSize
        
        setTextElements(prev => prev.map(text => 
          text.id === textElement.id 
            ? { ...text, width: textWidth, height: textHeight }
            : text
        ))
      }
    })
  }, [textElements])



  // Image upload and handling functions
  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        // Save current state before adding image
        saveToUndoStack()
        
        const newImageElement: ImageElement = {
          id: Date.now().toString(),
          src: e.target?.result as string,
          x: 100,
          y: 100,
          width: Math.min(img.width, 300), // Max width of 300px
          height: (img.height * Math.min(img.width, 300)) / img.width,
          originalWidth: img.width,
          originalHeight: img.height,
          isSelected: false
        }
        
        setImageElements(prev => [...prev, newImageElement])
        console.log('Image uploaded:', newImageElement)
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }, [saveToUndoStack])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDraggingImage(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDraggingImage(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDraggingImage(false)
    
    const files = Array.from(e.dataTransfer.files)
    const imageFiles = files.filter(file => file.type.startsWith('image/'))
    
    if (imageFiles.length > 0) {
      imageFiles.forEach(handleImageUpload)
    }
  }, [handleImageUpload])

  // Auto-save functionality
  const saveToLocalStorage = useCallback(() => {
    const state = {
      paths,
      textElements,
      mathElements,
      imageElements,
      timestamp: new Date().toISOString()
    }
    localStorage.setItem(`whiteboard-${roomId}`, JSON.stringify(state))
    setLastSaved(new Date())
    console.log('Auto-saved to localStorage')
  }, [paths, textElements, mathElements, imageElements, roomId])

  const loadFromLocalStorage = useCallback(() => {
    const saved = localStorage.getItem(`whiteboard-${roomId}`)
    if (saved) {
      try {
        const state = JSON.parse(saved)
        // Only load if there's actual data and we don't have existing content
        if (state.paths && state.paths.length > 0 && paths.length === 0) {
          setPaths(state.paths)
        }
        if (state.textElements && state.textElements.length > 0 && textElements.length === 0) {
          setTextElements(state.textElements)
        }
        if (state.mathElements && state.mathElements.length > 0 && mathElements.length === 0) {
          setMathElements(state.mathElements)
        }
        if (state.imageElements && state.imageElements.length > 0 && imageElements.length === 0) {
          setImageElements(state.imageElements)
        }
        console.log('Loaded from localStorage')
      } catch (error) {
        console.error('Error loading from localStorage:', error)
      }
    }
  }, [roomId, paths.length, textElements.length, mathElements.length, imageElements.length])

  const clearCanvas = () => {
    // Save current state before clearing
    saveToUndoStack()
    setPaths([])
    setTextElements([])
    setMathElements([])
    setImageElements([])
    console.log('Canvas cleared')
    
    // Sync clear action to other participants
    syncDrawingAction('clear', {})
  }



  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 's':
            e.preventDefault()
            saveToLocalStorage()
            break
          case 'z':
            e.preventDefault()
            if (e.shiftKey) {
              handleRedo()
            } else {
              handleUndo()
            }
            break
          case 'y':
            e.preventDefault()
            handleRedo()
            break
          case 'p':
            e.preventDefault()
            setIsColorPickerOpen(prev => !prev)
            break
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        // Delete selected elements or selected images
        if (selectedElements.text.length > 0 || selectedElements.math.length > 0 || selectedElements.image.length > 0) {
          deleteSelectedElements()
        } else {
          // Legacy: Delete selected images
          const selectedImages = imageElements.filter(img => img.isSelected)
          if (selectedImages.length > 0) {
            saveToUndoStack()
            setImageElements(prev => prev.filter(img => !img.isSelected))
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [saveToLocalStorage, handleUndo, handleRedo, imageElements, saveToUndoStack, selectedElements])

  // Smart Features Functions
  
  // Handwriting Recognition
  const recognizeHandwriting = useCallback(async (path: Array<{ x: number; y: number }>) => {
    setSmartFeatures(prev => ({
      ...prev,
      handwritingRecognition: {
        ...prev.handwritingRecognition,
        isProcessing: true
      }
    }))
    
    try {
      // Simulate AI handwriting recognition
      // In a real implementation, this would call an AI service like Google Cloud Vision API
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Analyze path characteristics to determine if it's text-like
      const isTextLike = analyzePathForText(path)
      
      if (isTextLike) {
        // Simulate recognized text based on path patterns
        const recognizedText = simulateTextRecognition(path)
        const confidence = Math.random() * 0.3 + 0.7 // 70-100% confidence
        
        setSmartFeatures(prev => ({
          ...prev,
          handwritingRecognition: {
            ...prev.handwritingRecognition,
            isProcessing: false,
            recognizedText,
            confidence
          }
        }))
        
        // Show suggestion to convert to text
        addAISuggestion('content', `Convert "${recognizedText}" to editable text?`, confidence, () => {
          convertDrawingToText(path, recognizedText)
        })
      }
    } catch (error) {
      console.error('Handwriting recognition failed:', error)
      setSmartFeatures(prev => ({
        ...prev,
        handwritingRecognition: {
          ...prev.handwritingRecognition,
          isProcessing: false
        }
      }))
    }
  }, [])
  
  // Analyze if a path looks like handwriting/text
  const analyzePathForText = useCallback((path: Array<{ x: number; y: number }>): boolean => {
    if (path.length < 10) return false
    
    // Check for horizontal movement (typical of text)
    const xRange = Math.max(...path.map(p => p.x)) - Math.min(...path.map(p => p.x))
    const yRange = Math.max(...path.map(p => p.y)) - Math.min(...path.map(p => p.y))
    
    // Text typically has more horizontal than vertical movement
    return xRange > yRange * 2 && xRange > 50
  }, [])
  
  // Simulate text recognition (replace with real AI service)
  const simulateTextRecognition = useCallback((path: Array<{ x: number; y: number }>): string => {
    const xRange = Math.max(...path.map(p => p.x)) - Math.min(...path.map(p => p.y))
    
    // Simple heuristics based on path length and shape
    if (xRange < 100) return 'Hi'
    if (xRange < 200) return 'Hello'
    if (xRange < 300) return 'Welcome'
    return 'Text'
  }, [])
  
  // Convert recognized drawing to editable text
  const convertDrawingToText = useCallback((path: Array<{ x: number; y: number }>, text: string) => {
    const centerX = (Math.min(...path.map(p => p.x)) + Math.max(...path.map(p => p.x))) / 2
    const centerY = (Math.min(...path.map(p => p.y)) + Math.max(...path.map(p => p.y))) / 2
    
    // Remove the original drawing path
    setPaths(prev => prev.filter(p => p.points !== path))
    
    // Add as text element
    const newTextElement: TextElement = {
      id: Date.now().toString(),
      text,
      x: centerX,
      y: centerY,
      color: currentColor,
      fontSize: currentFontSize,
      fontFamily: currentFont,
      isEditing: false,
      width: 0,
      height: 0,
      isBold: isBold,
      isItalic: isItalic,
      isUnderline: isUnderline,
      isStrikethrough: isStrikethrough,
      textAlign: textAlign,
      textShadow: { enabled: false, color: 'transparent', blur: 0, offsetX: 0, offsetY: 0 },
      outline: { enabled: false, color: 'transparent', width: 0 },
      glow: { enabled: false, color: 'transparent', blur: 0 },
      isList: false,
      listType: 'none',
      listLevel: 0,
      listItems: []
    }
    
    setTextElements(prev => [...prev, newTextElement])
    setEditingTextId(newTextElement.id)
    
    console.log('Converted drawing to text:', text)
  }, [currentColor, currentFontSize, currentFont, isBold, isItalic, isUnderline, isStrikethrough, textAlign])
  
  // AI Suggestions
  const addAISuggestion = useCallback((type: 'tool' | 'color' | 'style' | 'layout' | 'content', message: string, confidence: number, action: () => void) => {
    const suggestion = {
      id: Date.now().toString(),
      type,
      message,
      confidence,
      action
    }
    
    setSmartFeatures(prev => ({
      ...prev,
      aiSuggestions: {
        ...prev.aiSuggestions,
        suggestions: [...prev.aiSuggestions.suggestions, suggestion].slice(-5) // Keep last 5
      }
    }))
  }, [])
  
  // Shape Recognition
  const recognizeShapes = useCallback(async (path: Array<{ x: number; y: number }>) => {
    setSmartFeatures(prev => ({
      ...prev,
      shapeRecognition: {
        ...prev.shapeRecognition,
        isProcessing: true
      }
    }))
    
    try {
      // Simulate AI shape recognition
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const detectedShape = analyzePathForShape(path)
      
      if (detectedShape) {
        const shapeId = Date.now().toString()
        const newDetectedShape = {
          id: shapeId,
          type: detectedShape.type,
          confidence: detectedShape.confidence,
          pathId: path.toString(), // In real implementation, use actual path ID
          perfectShape: false
        }
        
        setSmartFeatures(prev => ({
          ...prev,
          shapeRecognition: {
            ...prev.shapeRecognition,
            isProcessing: false,
            detectedShapes: [...prev.shapeRecognition.detectedShapes, newDetectedShape]
          }
        }))
        
        // Show suggestion to perfect the shape
        addAISuggestion('style', `Perfect this ${detectedShape.type}?`, detectedShape.confidence, () => {
          perfectShape(path, detectedShape.type)
        })
      }
    } catch (error) {
      console.error('Shape recognition failed:', error)
      setSmartFeatures(prev => ({
        ...prev,
        shapeRecognition: {
          ...prev.shapeRecognition,
          isProcessing: false
        }
      }))
    }
  }, [addAISuggestion])
  
  // Analyze path for shape detection
  const analyzePathForShape = useCallback((path: Array<{ x: number; y: number }>): { type: 'circle' | 'rectangle' | 'triangle' | 'line' | 'arrow' | 'polygon', confidence: number } | null => {
    if (path.length < 3) return null
    
    const xCoords = path.map(p => p.x)
    const yCoords = path.map(p => p.y)
    const xRange = Math.max(...xCoords) - Math.min(...xCoords)
    const yRange = Math.max(...yCoords) - Math.min(...yCoords)
    
    // Calculate path characteristics
    const pathLength = path.length
    const startPoint = path[0]
    const endPoint = path[pathLength - 1]
    const distanceFromStartToEnd = Math.sqrt(
      Math.pow(endPoint.x - startPoint.x, 2) + Math.pow(endPoint.y - startPoint.y, 2)
    )
    
    // Check if path is closed (start and end are close)
    const isClosed = distanceFromStartToEnd < 20
    
    // Calculate total path length
    let totalPathLength = 0
    for (let i = 1; i < pathLength; i++) {
      totalPathLength += Math.sqrt(
        Math.pow(path[i].x - path[i-1].x, 2) + Math.pow(path[i].y - path[i-1].y, 2)
      )
    }
    
    // Calculate area using shoelace formula for closed shapes
    let area = 0
    if (isClosed && pathLength > 3) {
      for (let i = 0; i < pathLength - 1; i++) {
        area += (path[i].x * path[i + 1].y) - (path[i + 1].x * path[i].y)
      }
      area = Math.abs(area) / 2
    }
    
    // Shape detection logic
    if (xRange < 20 && yRange > 50) {
      // Very thin vertical line
      return { type: 'line', confidence: 0.9 }
    }
    
    if (yRange < 20 && xRange > 50) {
      // Very thin horizontal line
      return { type: 'line', confidence: 0.9 }
    }
    
    if (xRange > 100 && yRange < 50) {
      // Long horizontal line
      return { type: 'line', confidence: 0.8 }
    }
    
    if (yRange > 100 && xRange < 50) {
      // Long vertical line
      return { type: 'line', confidence: 0.8 }
    }
    
    if (isClosed) {
      // Check for circle (circular path with consistent radius)
      const centerX = (Math.min(...xCoords) + Math.max(...xCoords)) / 2
      const centerY = (Math.min(...yCoords) + Math.max(...yCoords)) / 2
      const expectedRadius = Math.min(xRange, yRange) / 2
      
      let isCircular = true
      let radiusVariance = 0
      
      for (let i = 0; i < pathLength; i++) {
        const distance = Math.sqrt(
          Math.pow(path[i].x - centerX, 2) + Math.pow(path[i].y - centerY, 2)
        )
        radiusVariance += Math.abs(distance - expectedRadius)
      }
      
      const averageRadiusVariance = radiusVariance / pathLength
      const circularity = 1 - (averageRadiusVariance / expectedRadius)
      
      if (circularity > 0.7 && Math.abs(xRange - yRange) < 20) {
        return { type: 'circle', confidence: Math.min(0.9, circularity) }
      }
      
      // Check for rectangle (4 corners, roughly rectangular)
      if (pathLength >= 4 && pathLength <= 8) {
        const aspectRatio = xRange / yRange
        if (aspectRatio > 0.5 && aspectRatio < 2.0) {
          // Check if corners are roughly 90 degrees
          let rightAngles = 0
          for (let i = 0; i < pathLength - 2; i++) {
            const p1 = path[i]
            const p2 = path[i + 1]
            const p3 = path[i + 2]
            
            const angle1 = Math.atan2(p2.y - p1.y, p2.x - p1.x)
            const angle2 = Math.atan2(p3.y - p2.y, p3.x - p2.x)
            const angleDiff = Math.abs(angle1 - angle2)
            
            if (Math.abs(angleDiff - Math.PI/2) < 0.3) {
              rightAngles++
            }
          }
          
          if (rightAngles >= 2) {
            return { type: 'rectangle', confidence: 0.8 }
          }
        }
      }
      
      // Check for triangle (3 corners)
      if (pathLength >= 3 && pathLength <= 6) {
        if (area > 100) { // Minimum area threshold
          return { type: 'triangle', confidence: 0.7 }
        }
      }
    }
    
    // Check for arrow (line with arrowhead)
    if (pathLength >= 4 && !isClosed) {
      const lastSegmentLength = Math.sqrt(
        Math.pow(path[pathLength-1].x - path[pathLength-2].x, 2) + 
        Math.pow(path[pathLength-1].y - path[pathLength-2].y, 2)
      )
      
      if (lastSegmentLength < xRange * 0.3) {
        return { type: 'arrow', confidence: 0.6 }
      }
    }
    
    // Default to polygon for complex closed shapes
    if (isClosed && pathLength > 4) {
      return { type: 'polygon', confidence: 0.5 }
    }
    
    return null
  }, [])
  
  // Perfect a detected shape
  const perfectShape = useCallback((path: Array<{ x: number; y: number }>, shapeType: string) => {
    console.log('Perfecting shape:', shapeType, 'with', path.length, 'points')
    
    // Save current state before perfecting
    saveToUndoStack()
    
    // Find the original path in the paths array and replace it with a perfect shape
    setPaths(prev => {
      return prev.map(existingPath => {
        // Check if this path matches the one we want to perfect
        if (existingPath.points.length === path.length && 
            existingPath.points.every((point, index) => 
              Math.abs(point.x - path[index].x) < 5 && 
              Math.abs(point.y - path[index].y) < 5
            )) {
          
          // Calculate bounding box for the perfect shape
          const xCoords = path.map(p => p.x)
          const yCoords = path.map(p => p.y)
          const minX = Math.min(...xCoords)
          const maxX = Math.max(...xCoords)
          const minY = Math.min(...yCoords)
          const maxY = Math.max(...yCoords)
          const centerX = (minX + maxX) / 2
          const centerY = (minY + maxY) / 2
          const width = maxX - minX
          const height = maxY - minY
          
          // Generate perfect shape points based on the detected type
          let perfectPoints: Array<{ x: number; y: number }> = []
          
          switch (shapeType) {
            case 'rectangle':
              // Create a perfect rectangle
              perfectPoints = [
                { x: minX, y: minY },
                { x: maxX, y: minY },
                { x: maxX, y: maxY },
                { x: minX, y: maxY },
                { x: minX, y: minY } // Close the shape
              ]
              break
              
            case 'circle':
              // Create a perfect circle using multiple points
              const radius = Math.min(width, height) / 2
              const steps = 32 // Number of points for smooth circle
              for (let i = 0; i <= steps; i++) {
                const angle = (i / steps) * 2 * Math.PI
                perfectPoints.push({
                  x: centerX + radius * Math.cos(angle),
                  y: centerY + radius * Math.sin(angle)
                })
              }
              break
              
            case 'triangle':
              // Create a perfect equilateral triangle
              const triangleRadius = Math.min(width, height) / 2
              perfectPoints = [
                { x: centerX, y: minY + triangleRadius },
                { x: centerX - triangleRadius * Math.cos(Math.PI / 6), y: maxY - triangleRadius * Math.sin(Math.PI / 6) },
                { x: centerX + triangleRadius * Math.cos(Math.PI / 6), y: maxY - triangleRadius * Math.sin(Math.PI / 6) },
                { x: centerX, y: minY + triangleRadius } // Close the shape
              ]
              break
              
            case 'line':
              // Create a perfect straight line
              perfectPoints = [
                { x: minX, y: centerY },
                { x: maxX, y: centerY }
              ]
              break
              
            case 'arrow':
              // Create a perfect arrow
              const arrowLength = width * 0.8
              const arrowHeadSize = Math.min(width, height) * 0.2
              perfectPoints = [
                { x: minX, y: centerY },
                { x: maxX - arrowHeadSize, y: centerY },
                { x: maxX - arrowHeadSize, y: centerY - arrowHeadSize },
                { x: maxX, y: centerY },
                { x: maxX - arrowHeadSize, y: centerY + arrowHeadSize },
                { x: maxX - arrowHeadSize, y: centerY }
              ]
              break
              
            default:
              // For unknown shapes, just return the original path
              return existingPath
          }
          
          // Return the perfected path
          return {
            ...existingPath,
            points: perfectPoints
          }
        }
        
        // Return unchanged path
        return existingPath
      })
    })
    
    // Update the detected shape to mark it as perfected
    setSmartFeatures(prev => ({
      ...prev,
      shapeRecognition: {
        ...prev.shapeRecognition,
        detectedShapes: prev.shapeRecognition.detectedShapes.map(shape => {
          if (shape.pathId === path.toString()) {
            return { ...shape, perfectShape: true }
          }
          return shape
        })
      }
    }))
    
    // Show success message
    addAISuggestion('style', `✨ Perfected ${shapeType}!`, 1.0, () => {})
    
    console.log('Shape perfected successfully:', shapeType)
  }, [addAISuggestion, saveToUndoStack])
  
  // Enhanced Auto-save Functions
  const saveVersion = useCallback(() => {
    const currentState: WhiteboardState = {
      paths: [...paths],
      textElements: [...textElements],
      mathElements: [...mathElements],
      imageElements: [...imageElements]
    }
    
    const version = {
      id: Date.now().toString(),
      timestamp: new Date(),
      description: `Auto-save at ${new Date().toLocaleTimeString()}`,
      data: currentState,
      size: JSON.stringify(currentState).length
    }
    
    setSmartFeatures(prev => ({
      ...prev,
      autoSave: {
        ...prev.autoSave,
        versionHistory: [...prev.autoSave.versionHistory, version].slice(-prev.autoSave.maxVersions)
      }
    }))
    
    console.log('Version saved:', version.description)
  }, [paths, textElements, mathElements, imageElements])
  
  const restoreVersion = useCallback((versionId: string) => {
    const version = smartFeatures.autoSave.versionHistory.find(v => v.id === versionId)
    if (!version) return
    
    // Save current state to undo stack first
    saveToUndoStack()
    
    // Restore the version
    setPaths(version.data.paths)
    setTextElements(version.data.textElements)
    setMathElements(version.data.mathElements)
    setImageElements(version.data.imageElements)
    
    console.log('Version restored:', version.description)
  }, [smartFeatures.autoSave.versionHistory, saveToUndoStack])
  
  const syncToCloud = useCallback(async () => {
    if (!smartFeatures.autoSave.cloudBackup) return
    
    setSmartFeatures(prev => ({
      ...prev,
      autoSave: {
        ...prev.autoSave,
        syncStatus: 'syncing'
      }
    }))
    
    try {
      // Simulate cloud sync
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setSmartFeatures(prev => ({
        ...prev,
        autoSave: {
          ...prev.autoSave,
          syncStatus: 'success',
          lastCloudSync: new Date()
        }
      }))
      
      console.log('Cloud sync completed')
    } catch (error) {
      setSmartFeatures(prev => ({
        ...prev,
        autoSave: {
          ...prev.autoSave,
          syncStatus: 'error'
        }
      }))
      
      console.error('Cloud sync failed:', error)
    }
  }, [smartFeatures.autoSave.cloudBackup])
  
  // Auto-save effect
  useEffect(() => {
    // Load saved state on mount
    loadFromLocalStorage()
  }, [loadFromLocalStorage])
  
  // Separate auto-save interval effect
  useEffect(() => {
    // Set up auto-save every 30 seconds
    const interval = setInterval(() => {
      if (smartFeatures.autoSave.enabled) {
        // Only save if there are actual changes
        if (paths.length > 0 || textElements.length > 0 || mathElements.length > 0 || imageElements.length > 0) {
          saveToLocalStorage()
          saveVersion() // Save version history
          
          // Trigger cloud sync if enabled
          if (smartFeatures.autoSave.cloudBackup) {
            syncToCloud()
          }
        }
      }
    }, smartFeatures.autoSave.interval * 1000)
    
    setAutoSaveInterval(interval)
    
    return () => {
      if (autoSaveInterval) {
        clearInterval(autoSaveInterval)
      }
    }
  }, [smartFeatures.autoSave.enabled, smartFeatures.autoSave.interval, smartFeatures.autoSave.cloudBackup, saveVersion, syncToCloud, paths.length, textElements.length, mathElements.length, imageElements.length])
  
  // Calculator functions

  // Click outside handler for color picker and text color picker
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isColorPickerOpen && !(event.target as Element).closest('.color-picker-container')) {
        setIsColorPickerOpen(false)
      }
      if (isTextColorPickerOpen && !(event.target as Element).closest('.text-color-picker-container')) {
        setIsTextColorPickerOpen(false)
      }
      if (isHighlightColorPickerOpen && !(event.target as Element).closest('.highlight-color-picker-container')) {
        setIsHighlightColorPickerOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isColorPickerOpen, isTextColorPickerOpen, isHighlightColorPickerOpen])

  // Close text color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isTextColorPickerOpen && !(event.target as Element).closest('.text-color-picker-container')) {
        setIsTextColorPickerOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isTextColorPickerOpen])

  // Selection functions
  const selectElement = useCallback((type: 'text' | 'math' | 'image', id: string) => {
    setSelectedElements(prev => ({
      ...prev,
      [type]: prev[type].includes(id) 
        ? prev[type].filter(item => item !== id)
        : [...prev[type], id]
    }))
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedElements({
      text: [],
      math: [],
      image: []
    })
  }, [])

  const deleteSelectedElements = useCallback(() => {
    if (selectedElements.text.length === 0 && 
        selectedElements.math.length === 0 && 
        selectedElements.image.length === 0) {
      return
    }

    // Save current state before deleting
    saveToUndoStack()

    // Delete selected text elements
    if (selectedElements.text.length > 0) {
      setTextElements(prev => prev.filter(text => !selectedElements.text.includes(text.id)))
    }

    // Delete selected math elements
    if (selectedElements.math.length > 0) {
      setMathElements(prev => prev.filter(math => !selectedElements.math.includes(math.id)))
    }

    // Delete selected image elements
    if (selectedElements.image.length > 0) {
      setImageElements(prev => prev.filter(image => !selectedElements.image.includes(image.id)))
    }

    // Clear selection
    clearSelection()
    console.log('Deleted selected elements:', selectedElements)
  }, [selectedElements, saveToUndoStack, clearSelection])

  // Add placeholder styles
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      .whiteboard-container {
        margin: 0 !important;
        padding: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        border: none !important;
        outline: none !important;
        overflow: hidden !important;
        min-width: 0 !important;
        min-height: 0 !important;
      }
      
      .whiteboard-container * {
        box-sizing: border-box;
      }
      
      .whiteboard-container canvas {
        margin: 0 !important;
        border: none !important;
        outline: none !important;
        resize: none !important;
        min-width: 0 !important;
        min-height: 0 !important;
      }
      
      /* Zoom-responsive whiteboard */
      .whiteboard-container .zoom-responsive {
        transform-origin: top left;
        transition: all 0.2s ease;
      }
      
      /* Ensure toolbar doesn't get too cramped on zoom */
      @media screen and (max-resolution: 1dppx) {
        .whiteboard-container button {
          min-width: max-content;
          padding: 0.5rem 0.75rem;
        }
      }
      
      /* Handle high zoom levels */
      @media screen and (min-resolution: 2dppx) {
        .whiteboard-container .zoom-responsive {
          gap: 0.75rem;
        }
      }
      
      /* Ensure proper spacing at different zoom levels */
      .whiteboard-container .zoom-adaptive {
        gap: clamp(0.5rem, 1vw, 1rem);
      }
      
      /* Responsive whiteboard layout */
      .whiteboard-container {
        display: flex !important;
        flex-direction: column !important;
        height: 100% !important;
        width: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
      }
      
      /* Canvas responsiveness */
      .whiteboard-container canvas {
        flex: 1 !important;
        min-width: 0 !important;
        min-height: 0 !important;
        max-width: 100% !important;
        max-height: 100% !important;
      }
      
      /* Toolbar responsiveness */
      .whiteboard-container .toolbar-responsive {
        flex-shrink: 0 !important;
        min-height: 60px !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
      }
      
      /* Handle zoom scaling */
      @media (max-width: 768px) {
        .whiteboard-container .toolbar-responsive {
          padding: 0.5rem !important;
        }
        
        .whiteboard-container button {
          padding: 0.5rem !important;
        }
      }
      
      /* Ensure video sidebar isn't cut off */
      .whiteboard-container {
        position: relative !important;
        z-index: 1 !important;
        width: calc(100vw - 350px) !important;
        max-width: calc(100vw - 350px) !important;
        min-width: 0 !important;
        flex: 1 !important;
      }
      
      /* Add right margin to prevent overlap */
      .whiteboard-container::after {
        content: '' !important;
        position: absolute !important;
        right: 0 !important;
        top: 0 !important;
        width: 20px !important;
        height: 100% !important;
        background: transparent !important;
        pointer-events: none !important;
      }
      
      /* Ensure canvas fits within bounds */
      .whiteboard-container canvas {
        max-width: 100% !important;
        max-height: 100% !important;
        width: 100% !important;
        height: 100% !important;
        object-fit: contain !important;
      }
      
      /* Responsive width adjustments */
      @media (max-width: 1400px) {
        .whiteboard-container {
          width: calc(100vw - 400px) !important;
          max-width: calc(100vw - 400px) !important;
        }
      }
      
      @media (max-width: 1024px) {
        .whiteboard-container {
          width: calc(100vw - 350px) !important;
          max-width: calc(100vw - 350px) !important;
        }
      }
      
      @media (max-width: 768px) {
        .whiteboard-container {
          width: calc(100vw - 300px) !important;
          max-width: calc(100vw - 300px) !important;
        }
      }
    `
    document.head.appendChild(style)
    
    // Add zoom detection for whiteboard
    const handleZoomChange = () => {
      const zoom = window.devicePixelRatio || 1
      const whiteboard = document.querySelector('.whiteboard-container') as HTMLElement
      if (whiteboard) {
        if (zoom > 1.5) {
          // High zoom - increase spacing
          whiteboard.style.setProperty('--toolbar-gap', '1rem')
          whiteboard.style.setProperty('--toolbar-padding', '1rem 1.5rem')
        } else if (zoom > 1.2) {
          // Medium zoom - moderate spacing
          whiteboard.style.setProperty('--toolbar-gap', '0.75rem')
          whiteboard.style.setProperty('--toolbar-padding', '0.75rem 1rem')
        } else {
          // Normal zoom - default spacing
          whiteboard.style.setProperty('--toolbar-gap', '0.5rem')
          whiteboard.style.setProperty('--toolbar-padding', '0.75rem 1rem')
        }
      }
    }
    
    // Add dynamic width adjustment for video sidebar
    const adjustWhiteboardWidth = () => {
      const whiteboard = document.querySelector('.whiteboard-container') as HTMLElement
      const videoSidebar = document.querySelector('[data-video-sidebar]') || 
                          document.querySelector('.video-sidebar') ||
                          document.querySelector('[class*="video"]') ||
                          document.querySelector('[class*="sidebar"]')
      
      if (whiteboard && videoSidebar) {
        const sidebarWidth = videoSidebar.getBoundingClientRect().width
        const availableWidth = window.innerWidth - sidebarWidth - 20 // 20px buffer
        whiteboard.style.width = `${availableWidth}px`
        whiteboard.style.maxWidth = `${availableWidth}px`
      } else if (whiteboard) {
        // Fallback: use viewport width minus estimated sidebar width
        const estimatedSidebarWidth = 350
        const availableWidth = window.innerWidth - estimatedSidebarWidth - 20
        whiteboard.style.width = `${availableWidth}px`
        whiteboard.style.maxWidth = `${availableWidth}px`
      }
    }
    
    // Initial calls
    handleZoomChange()
    adjustWhiteboardWidth()
    
    // Listen for changes
    window.addEventListener('resize', () => {
      handleZoomChange()
      adjustWhiteboardWidth()
    })
    
    // Use ResizeObserver for more precise detection
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(() => {
        adjustWhiteboardWidth()
      })
      
      // Observe the document body for layout changes
      resizeObserver.observe(document.body)
      
      // Also observe any video sidebar if found
      const videoSidebar = document.querySelector('[data-video-sidebar]') || 
                          document.querySelector('.video-sidebar') ||
                          document.querySelector('[class*="video"]') ||
                          document.querySelector('[class*="sidebar"]')
      if (videoSidebar) {
        resizeObserver.observe(videoSidebar)
      }
      
      return () => {
        resizeObserver.disconnect()
        document.head.removeChild(style)
        window.removeEventListener('resize', () => {
          handleZoomChange()
          adjustWhiteboardWidth()
        })
      }
    }
    
    return () => {
      document.head.removeChild(style)
      window.removeEventListener('resize', () => {
        handleZoomChange()
        adjustWhiteboardWidth()
      })
    }
  }, [])

  return (
    <div className="whiteboard-container h-full w-full flex flex-col min-w-0 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 lg:p-4 bg-gray-100 border-b border-gray-300 flex-shrink-0 min-h-[60px] toolbar-responsive zoom-responsive">
        <div className="flex items-center gap-3 lg:gap-6 overflow-x-auto zoom-adaptive">
          {/* Tools */}
          <div className="flex gap-2 lg:gap-3">
            {tools.map(tool => (
              <button
                key={tool.id}
                onClick={() => setCurrentTool(tool.id)}
                className={`p-2 lg:p-3 rounded-lg transition-all duration-200 flex-shrink-0 ${
                  currentTool === tool.id 
                    ? 'bg-blue-500 text-white shadow-md transform scale-105' 
                    : 'bg-white hover:bg-gray-200 hover:shadow-md'
                }`}
                title={tool.name}
              >
                <span className="text-lg">{tool.icon}</span>
              </button>
            ))}
          </div>

          {/* Colors */}
          <div className="flex items-center gap-3 lg:gap-4">
            {/* Current Color Display */}
            <div className="flex items-center gap-2 lg:gap-3">
              <div 
                className="w-8 lg:w-10 h-8 lg:h-10 rounded-lg border-2 border-gray-300 cursor-pointer hover:border-gray-400 transition-colors shadow-sm flex-shrink-0"
                style={{ backgroundColor: currentColor }}
                onClick={() => setIsColorPickerOpen(!isColorPickerOpen)}
                title="Click to open color picker"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-sm text-gray-600 font-mono font-semibold truncate">{currentColor}</span>
                <span className="text-xs text-gray-500">Click to change</span>
              </div>
            </div>
          </div>

          {/* Width */}
          <div className="flex items-center gap-2 lg:gap-3">
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Width:</span>
            <input
              type="range"
              min="1"
              max="20"
              value={currentWidth}
              onChange={(e) => setCurrentWidth(Number(e.target.value))}
              className="w-20 lg:w-24"
            />
            <span className="text-sm font-medium text-gray-700 w-6 lg:w-8 text-center">{currentWidth}</span>
          </div>

          {/* Rich Text Controls (only show when text tool is selected) */}
          {currentTool === 'text' && (
            <div className="flex items-center gap-3 lg:gap-4 border-l border-gray-300 pl-4 lg:pl-6 ml-4 lg:ml-6 overflow-x-auto">
              {/* Font Family */}
              <div className="flex items-center gap-2 lg:gap-3">
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Font:</span>
                <select
                  value={currentFont}
                  onChange={(e) => setCurrentFont(e.target.value)}
                  className="px-2 lg:px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm min-w-[80px] lg:min-w-[100px]"
                >
                  {fonts.map(font => (
                    <option key={font.value} value={font.value}>{font.name}</option>
                  ))}
                </select>
              </div>

              {/* Font Size */}
              <div className="flex items-center gap-2 lg:gap-3">
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Size:</span>
                <select
                  value={currentFontSize}
                  onChange={(e) => setCurrentFontSize(Number(e.target.value))}
                  className="px-2 lg:px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm min-w-[60px] lg:min-w-[80px]"
                >
                  {fontSizes.map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>

              {/* Text Color and Highlight */}
              <div className="flex items-center gap-2 lg:gap-3">
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Text:</span>
                <div className="relative text-color-picker-container">
                  <button
                    onClick={() => setIsTextColorPickerOpen(!isTextColorPickerOpen)}
                    className="px-2 lg:px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm flex items-center gap-1 lg:gap-2 flex-shrink-0"
                    title="Text Color"
                  >
                    <span className="font-bold" style={{ color: textColor }}>A</span>
                    <span className="text-xs text-gray-500">▼</span>
                  </button>
                  {highlightColor !== 'transparent' && (
                    <div 
                      className="w-3 lg:w-4 h-3 lg:h-4 rounded border border-gray-300 ml-1 lg:ml-2 flex-shrink-0"
                      style={{ backgroundColor: highlightColor }}
                      title="Highlight Color"
                    />
                  )}
                  
                  {isTextColorPickerOpen && (
                    <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-3 z-50 min-w-48">
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
                          <input
                            type="color"
                            value={textColor}
                            onChange={(e) => setTextColor(e.target.value)}
                            className="w-full h-10 border border-gray-300 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Highlight Color</label>
                          <input
                            type="color"
                            value={highlightColor === 'transparent' ? '#FFFF00' : highlightColor}
                            onChange={(e) => setHighlightColor(e.target.value)}
                            className="w-full h-10 border border-gray-300 rounded"
                          />
                          <button
                            onClick={() => setHighlightColor('transparent')}
                            className="mt-2 px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
                          >
                            No Highlight
                          </button>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Quick Colors</label>
                          <div className="grid grid-cols-6 gap-1">
                            {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FF8000', '#8000FF', '#0080FF', '#FF0080', '#80FF00'].map(color => (
                              <button
                                key={color}
                                onClick={() => setTextColor(color)}
                                className={`w-6 h-6 rounded border ${textColor === color ? 'ring-2 ring-blue-500' : 'hover:ring-1 ring-gray-300'}`}
                                style={{ backgroundColor: color }}
                                title={color}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Text Styling Buttons */}
              <div className="flex items-center gap-1 lg:gap-2">
                <button
                  onClick={() => setIsBold(!isBold)}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    isBold ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Bold"
                >
                  <strong>B</strong>
                </button>
                <button
                  onClick={() => setIsItalic(!isItalic)}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    isItalic ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Italic"
                >
                  <em>I</em>
                </button>
                <button
                  onClick={() => setIsUnderline(!isUnderline)}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    isUnderline ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Underline"
                >
                  <u>U</u>
                </button>
                <button
                  onClick={() => setIsStrikethrough(!isStrikethrough)}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    isStrikethrough ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Strikethrough"
                >
                  <s>S</s>
                </button>
              </div>

              {/* Text Alignment */}
              <div className="flex items-center gap-1 lg:gap-2">
                <button
                  onClick={() => setTextAlign('left')}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    textAlign === 'left' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Left Align"
                >
                  ⬅️
                </button>
                <button
                  onClick={() => setTextAlign('center')}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    textAlign === 'center' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Center Align"
                >
                  ↔️
                </button>
                <button
                  onClick={() => setTextAlign('right')}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    textAlign === 'right' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Right Align"
                >
                  ➡️
                </button>
                <button
                  onClick={() => setTextAlign('justify')}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    textAlign === 'justify' ? 'bg-blue-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Justify"
                >
                  ↔️↔️
                </button>
              </div>

              {/* List Controls */}
              <div className="flex items-center gap-1 lg:gap-2">
                <button
                  onClick={() => setIsList(!isList)}
                  className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                    isList ? 'bg-green-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                  }`}
                  title="Toggle Lists"
                >
                  📝
                </button>
                {isList && (
                  <>
                    <button
                      onClick={() => setListType('bullet')}
                      className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                        listType === 'bullet' ? 'bg-green-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                      }`}
                      title="Bullet List"
                    >
                      •
                    </button>
                    <button
                      onClick={() => setListType('numbered')}
                      className={`px-2 lg:px-3 py-2 text-sm rounded-lg transition-all duration-200 flex-shrink-0 ${
                        listType === 'numbered' ? 'bg-green-500 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300 shadow-sm'
                      }`}
                      title="Numbered List"
                    >
                      1.
                    </button>
                    <button
                      onClick={() => setListLevel(prev => Math.max(0, prev - 1))}
                      className="px-2 lg:px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg shadow-sm transition-all duration-200 flex-shrink-0"
                      title="Decrease Indent"
                    >
                      ←
                    </button>
                    <button
                      onClick={() => setListLevel(prev => prev + 1)}
                      className="px-2 lg:px-3 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg shadow-sm transition-all duration-200 flex-shrink-0"
                      title="Increase Indent"
                    >
                      →
                    </button>
                  </>
                )}
              </div>

              {/* Text Effects Toggle */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    // Toggle text effects panel
                    const effectsPanel = document.getElementById('text-effects-panel')
                    if (effectsPanel) {
                      effectsPanel.classList.toggle('hidden')
                    }
                  }}
                  className="px-2 lg:px-3 py-2 text-sm bg-purple-500 text-white rounded-lg hover:bg-purple-600 shadow-sm transition-all duration-200 flex-shrink-0"
                  title="Text Effects"
                >
                  ✨
                </button>
              </div>
            </div>
          )}

          {/* Additional Tools */}
          <div className="flex items-center gap-2 lg:gap-3 border-l border-gray-300 pl-4 lg:pl-6 ml-4 lg:ml-6 overflow-x-auto">
            {additionalTools.map(tool => (
              <button
                key={tool.id}
                onClick={tool.action}
                className="px-3 lg:px-4 py-2 lg:py-3 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center gap-1 lg:gap-2 shadow-sm transition-all duration-200 hover:shadow-md flex-shrink-0"
                title={tool.name}
              >
                <span className="text-lg">{tool.icon}</span>
                <span className="hidden sm:inline font-medium text-gray-700">{tool.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 lg:gap-3 flex-shrink-0">
          <button
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="p-2 lg:p-3 bg-white rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all duration-200 hover:shadow-md flex-shrink-0"
            title={`Undo (${undoStack.length} available)`}
          >
            <span className="text-lg">↩️</span>
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-2 lg:p-3 bg-white rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all duration-200 hover:shadow-md flex-shrink-0"
            title={`Redo (${redoStack.length} available)`}
          >
            <span className="text-lg">↪️</span>
          </button>
          <button
            onClick={deleteSelectedElements}
            disabled={selectedElements.text.length === 0 && selectedElements.math.length === 0 && selectedElements.image.length === 0}
            className="p-2 lg:p-3 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all duration-200 hover:shadow-md flex-shrink-0"
            title={`Delete Selected (${selectedElements.text.length + selectedElements.math.length + selectedElements.image.length} items)`}
          >
            <span className="text-lg">🗑️</span>
          </button>
          <button
            onClick={() => document.getElementById('image-upload')?.click()}
            className="p-2 lg:p-3 bg-green-500 text-white rounded-lg hover:bg-green-600 shadow-sm transition-all duration-200 hover:shadow-md flex-shrink-0"
            title="Upload Image"
          >
            <span className="text-lg">📷</span>
          </button>
          <button
            onClick={saveToLocalStorage}
            className="p-2 lg:p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 shadow-sm transition-all duration-200 hover:shadow-md flex-shrink-0"
            title="Save Now"
          >
            <span className="text-lg">💾</span>
          </button>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const files = Array.from(e.target.files || [])
              files.forEach(handleImageUpload)
              e.target.value = '' // Reset input
            }}
            className="hidden"
          />
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-hidden min-w-0 min-h-0">
        <canvas
          ref={canvasRef}
          className={`w-full h-full ${
            currentTool === 'eraser' ? 'cursor-crosshair' :
            hoveredTextId ? 'cursor-text' : 'cursor-crosshair'
          } ${
            isDraggingImage ? 'border-2 border-dashed border-blue-500 bg-blue-50' : ''
          }`}
          onMouseDown={handleMouseDown}
          onMouseMove={(e) => {
            handleMouseMove(e)
            handleCanvasMouseMove(e)
          }}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        />



        {/* Drag & Drop Overlay */}
        {isDraggingImage && (
          <div className="absolute inset-0 bg-blue-500 bg-opacity-20 flex items-center justify-center pointer-events-none">
            <div className="bg-white px-6 py-4 rounded-lg shadow-lg border-2 border-dashed border-blue-500">
              <p className="text-blue-600 font-semibold text-lg">Drop images here!</p>
            </div>
          </div>
        )}

        {/* Inline Text Editing */}
        {editingTextId && (
          <div 
            className="absolute z-50"
            style={{
              left: textElements.find(t => t.id === editingTextId)?.x || 0,
              top: textElements.find(t => t.id === editingTextId)?.y || 0
            }}
          >
            <input
              type="text"
              defaultValue={textElements.find(t => t.id === editingTextId)?.text || ''}
              className="px-3 py-2 border-2 border-blue-500 rounded-lg bg-white text-black text-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-600"
              style={{
                fontSize: `${textElements.find(t => t.id === editingTextId)?.fontSize || 16}px`,
                fontFamily: textElements.find(t => t.id === editingTextId)?.fontFamily || 'Arial, sans-serif',
                color: textElements.find(t => t.id === editingTextId)?.color || '#000000',
                minWidth: '120px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
              }}
              autoFocus
              onBlur={(e) => updateText(editingTextId, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  updateText(editingTextId, e.currentTarget.value)
                } else if (e.key === 'Escape') {
                  cancelText()
                }
              }}
            />
          </div>
        )}
        {/* Delete Button for Text Elements */}
        {hoveredTextId && (
          <div 
            className="absolute z-40"
            style={{
              left: (textElements.find(t => t.id === hoveredTextId)?.x || 0) + (textElements.find(t => t.id === hoveredTextId)?.width || 0) + 10,
              top: textElements.find(t => t.id === hoveredTextId)?.y || 0
            }}
          >
            <button
              onClick={() => deleteText(hoveredTextId)}
              className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors shadow-lg"
              title="Delete text"
            >
              ×
            </button>
          </div>
        )}

        {/* Delete Button for Selected Images */}
        {imageElements.filter(img => img.isSelected).map(selectedImage => (
          <div 
            key={selectedImage.id}
            className="absolute z-40"
            style={{
              left: selectedImage.x + selectedImage.width + 10,
              top: selectedImage.y
            }}
          >
            <button
              onClick={() => {
                saveToUndoStack()
                setImageElements(prev => prev.filter(img => img.id !== selectedImage.id))
              }}
              className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors shadow-lg"
              title="Delete image"
            >
              ×
            </button>
          </div>
        ))}

        {/* Calculator Component */}
        {calculator.isOpen && (
          <div className="absolute top-20 right-4 bg-white border border-gray-300 rounded-lg shadow-xl p-4 z-50 min-w-80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">🧮 Scientific Calculator</h3>
              <button
                onClick={() => setCalculator(prev => ({ ...prev, isOpen: false }))}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            {/* Display */}
            <div className="bg-gray-100 p-3 rounded mb-4 font-mono text-right">
              <div className="text-sm text-gray-600 mb-1">{calculator.expression}</div>
              <div className="text-xl font-bold">{calculator.result || '0'}</div>
            </div>
            
            {/* Calculator Buttons */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {/* Scientific Functions */}
              <button onClick={() => handleCalculatorInput('sin(')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">sin</button>
              <button onClick={() => handleCalculatorInput('cos(')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">cos</button>
              <button onClick={() => handleCalculatorInput('tan(')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">tan</button>
              <button onClick={() => handleCalculatorInput('√(')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">√</button>
              
              <button onClick={() => handleCalculatorInput('log(')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">log</button>
              <button onClick={() => handleCalculatorInput('ln(')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">ln</button>
              <button onClick={() => handleCalculatorInput('π')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">π</button>
              <button onClick={() => handleCalculatorInput('e')} className="p-2 bg-blue-100 hover:bg-blue-200 rounded text-sm">e</button>
              
              {/* Numbers and Operations */}
              <button onClick={() => handleCalculatorInput('7')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">7</button>
              <button onClick={() => handleCalculatorInput('8')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">8</button>
              <button onClick={() => handleCalculatorInput('9')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">9</button>
              <button onClick={() => handleCalculatorInput('÷')} className="p-3 bg-orange-400 hover:bg-orange-500 text-white rounded">÷</button>
              
              <button onClick={() => handleCalculatorInput('4')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">4</button>
              <button onClick={() => handleCalculatorInput('5')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">5</button>
              <button onClick={() => handleCalculatorInput('6')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">6</button>
              <button onClick={() => handleCalculatorInput('×')} className="p-3 bg-orange-400 hover:bg-orange-500 text-white rounded">×</button>
              
              <button onClick={() => handleCalculatorInput('1')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">1</button>
              <button onClick={() => handleCalculatorInput('2')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">2</button>
              <button onClick={() => handleCalculatorInput('3')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">3</button>
              <button onClick={() => handleCalculatorInput('-')} className="p-3 bg-orange-400 hover:bg-orange-500 text-white rounded">-</button>
              
              <button onClick={() => handleCalculatorInput('0')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">0</button>
              <button onClick={() => handleCalculatorInput('.')} className="p-3 bg-gray-200 hover:bg-gray-300 rounded">.</button>
              <button onClick={() => handleCalculatorInput('=')} className="p-3 bg-green-500 hover:bg-green-600 text-white rounded">=</button>
              <button onClick={() => handleCalculatorInput('+')} className="p-3 bg-orange-400 hover:bg-orange-500 text-white rounded">+</button>
              
              {/* Control Buttons */}
              <button onClick={() => handleCalculatorInput('C')} className="p-2 bg-red-400 hover:bg-red-500 text-white rounded text-sm">C</button>
              <button onClick={() => handleCalculatorInput('⌫')} className="p-2 bg-red-400 hover:bg-red-500 text-white rounded text-sm">⌫</button>
              <button onClick={() => handleCalculatorInput('(')} className="p-2 bg-gray-300 hover:bg-gray-400 rounded text-sm">(</button>
              <button onClick={() => handleCalculatorInput(')')} className="p-2 bg-gray-300 hover:bg-gray-400 rounded text-sm">)</button>
            </div>
            
            {/* History */}
            {calculator.history.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">History</h4>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {calculator.history.map((entry, index) => (
                    <div key={index} className="text-xs text-gray-600 p-2 bg-gray-50 rounded">
                      <div className="font-mono">{entry.expression} = {entry.result}</div>
                      <div className="text-gray-400">{entry.timestamp.toLocaleTimeString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Graph Paper Settings Panel */}
        {graphPaper.enabled && (
          <div className="absolute top-20 left-4 bg-white border border-gray-300 rounded-lg shadow-xl p-4 z-50 min-w-64">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">📐 Graph Paper Settings</h3>
              <button
                onClick={() => setGraphPaper(prev => ({ ...prev, enabled: false }))}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Grid Size */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grid Size: {graphPaper.gridSize}px</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={graphPaper.gridSize}
                  onChange={(e) => setGraphPaper(prev => ({ ...prev, gridSize: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              {/* Grid Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grid Color</label>
                <input
                  type="color"
                  value={graphPaper.gridColor}
                  onChange={(e) => setGraphPaper(prev => ({ ...prev, gridColor: e.target.value }))}
                  className="w-full h-10 border border-gray-300 rounded"
                />
              </div>
              
              {/* Grid Opacity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Opacity: {Math.round(graphPaper.gridOpacity * 100)}%</label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={graphPaper.gridOpacity}
                  onChange={(e) => setGraphPaper(prev => ({ ...prev, gridOpacity: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              {/* Show Axes */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={graphPaper.showAxes}
                  onChange={(e) => setGraphPaper(prev => ({ ...prev, showAxes: e.target.checked }))}
                  className="rounded"
                />
                <label className="text-sm font-medium text-gray-700">Show Axes</label>
              </div>
              
              {/* Axes Color */}
              {graphPaper.showAxes && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Axes Color</label>
                  <input
                    type="color"
                    value={graphPaper.axesColor}
                    onChange={(e) => setGraphPaper(prev => ({ ...prev, axesColor: e.target.value }))}
                    className="w-full h-10 border border-gray-300 rounded"
                  />
                </div>
              )}
              
              {/* Snap to Grid */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={graphPaper.snapToGrid}
                  onChange={(e) => setGraphPaper(prev => ({ ...prev, snapToGrid: e.target.checked }))}
                  className="rounded"
                />
                <label className="text-sm font-medium text-gray-700">Snap to Grid</label>
              </div>
            </div>
          </div>
        )}

        {/* Math Editor Component */}
        {editingTextId && mathElements.find(m => m.id === editingTextId) && (
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-lg shadow-xl p-6 z-50 min-w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">∑ Math Equation Editor</h3>
              <button
                onClick={() => setEditingTextId(null)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              {/* LaTeX Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">LaTeX Equation</label>
                <textarea
                  value={mathElements.find(m => m.id === editingTextId)?.latex || ''}
                  onChange={(e) => {
                    const newLatex = e.target.value
                    setMathElements(prev => prev.map(math => 
                      math.id === editingTextId 
                        ? { 
                            ...math, 
                            latex: newLatex,
                            // Recalculate dimensions based on new LaTeX
                            width: Math.max(120, newLatex.length * 8),
                            height: math.fontSize + 20
                          }
                        : math
                    ))
                  }}
                  className="w-full h-24 p-3 border border-gray-300 rounded font-mono text-sm resize-none"
                  placeholder="Enter LaTeX equation (e.g., x^2 + y^2 = r^2)"
                />
              </div>
              
              {/* Live Preview */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preview</label>
                <div className="p-4 bg-gray-50 rounded border min-h-16 flex items-center justify-center">
                  {(() => {
                    const mathElement = mathElements.find(m => m.id === editingTextId)
                    if (!mathElement) return null
                    
                    try {
                      return mathElement.displayMode ? (
                        <BlockMath math={mathElement.latex} />
                      ) : (
                        <InlineMath math={mathElement.latex} />
                      )
                    } catch (error) {
                      return <span className="text-red-500 text-sm">Invalid LaTeX</span>
                    }
                  })()}
                </div>
              </div>
              
              {/* Display Mode Toggle */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={mathElements.find(m => m.id === editingTextId)?.displayMode || false}
                  onChange={(e) => {
                    setMathElements(prev => prev.map(math => 
                      math.id === editingTextId 
                        ? { 
                            ...math, 
                            displayMode: e.target.checked,
                            // Adjust dimensions for display mode
                            width: e.target.checked ? Math.max(200, math.latex.length * 10) : Math.max(120, math.latex.length * 8),
                            height: math.fontSize + (e.target.checked ? 30 : 20)
                          }
                        : math
                    ))
                  }}
                  className="rounded"
                />
                <label className="text-sm font-medium text-gray-700">Display Mode (centered equation)</label>
              </div>
              
              {/* Common LaTeX Examples */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quick Examples</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'x^2 + y^2 = r^2',
                    '\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}',
                    '\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}',
                    '\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}'
                  ].map((example, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setMathElements(prev => prev.map(math => 
                          math.id === editingTextId 
                            ? { 
                                ...math, 
                                latex: example,
                                // Recalculate dimensions based on new LaTeX
                                width: Math.max(120, example.length * 8),
                                height: math.fontSize + 20
                              }
                            : math
                        ))
                      }}
                      className="p-2 text-xs bg-blue-100 hover:bg-blue-200 rounded text-left"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex space-x-2 pt-4">
                <button
                  onClick={() => setEditingTextId(null)}
                  className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Save changes
                    setEditingTextId(null)
                    saveToUndoStack()
                  }}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="p-3 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Tool: {tools.find(t => t.id === currentTool)?.name} | 
            Color: {currentColor} | 
            Width: {currentWidth}
          </div>
          <div className="text-sm text-gray-500">
            {paths.length} paths, {textElements.length} text elements, {mathElements.length} math elements, {imageElements.length} images | 
            Undo: {undoStack.length}, Redo: {redoStack.length} | 
            {selectedElements.text.length + selectedElements.math.length + selectedElements.image.length > 0 && (
              <span className="text-green-600 font-medium">
                Selected: {selectedElements.text.length + selectedElements.math.length + selectedElements.image.length} items | 
              </span>
            )}
            Last saved: {lastSaved.toLocaleTimeString()}
          </div>
        </div>
        <div className="text-xs text-gray-400 mt-1">
          💡 <strong>Keyboard Shortcuts:</strong> Ctrl+S (Save), Ctrl+Z (Undo), Ctrl+Shift+Z (Redo), Ctrl+P (Color Picker), Delete (Remove selected) | 
          <strong>Debug:</strong> Drawing: {isDrawing ? 'Yes' : 'No'}, Tool: {currentTool}, Paths: {paths.length} | 
          <strong>Features:</strong> {graphPaper.enabled ? '📐 Graph Paper' : ''} {calculator.isOpen ? '🧮 Calculator' : ''} {isList ? '📝 Lists' : ''} | 
          <strong>AI Features:</strong> Always Active ✍️🔷🤖☁️
        </div>
      </div>

      {/* AI Suggestions Panel */}
      {smartFeatures.aiSuggestions.enabled && smartFeatures.aiSuggestions.suggestions.length > 0 && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-white border border-gray-300 rounded-lg shadow-xl p-4 z-50 min-w-96">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">🤖 AI Suggestions</h3>
            <button
              onClick={() => setSmartFeatures(prev => ({
                ...prev,
                aiSuggestions: {
                  ...prev.aiSuggestions,
                  suggestions: []
                }
              }))}
              className="text-gray-500 hover:text-gray-700 text-xl"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-3">
            {smartFeatures.aiSuggestions.suggestions.map(suggestion => (
              <div key={suggestion.id} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-blue-800">{suggestion.message}</p>
                    <p className="text-xs text-blue-600 mt-1">
                      Confidence: {Math.round(suggestion.confidence * 100)}%
                    </p>
                    {/* Show perfected status for shape suggestions */}
                    {suggestion.type === 'style' && suggestion.message.includes('Perfect') && (
                      <div className="flex items-center mt-2">
                        <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                          ✨ Shape Perfecting Available
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={suggestion.action}
                    className="ml-3 px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                  >
                    {suggestion.type === 'style' && suggestion.message.includes('Perfect') ? 'Perfect' : 'Apply'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Smart Features Status Indicators */}
      <div className="absolute bottom-20 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-3 z-40">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">🧠 Smart Features</h4>
        <div className="space-y-2 text-xs">
          {/* Handwriting Recognition Status */}
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>AI Text: Always Active</span>
            {smartFeatures.handwritingRecognition.isProcessing && (
              <span className="text-blue-500">⏳ Processing...</span>
            )}
          </div>
          
          {/* Shape Recognition Status */}
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>AI Shapes: Always Active</span>
            {smartFeatures.shapeRecognition.isProcessing && (
              <span className="text-blue-500">⏳ Processing...</span>
            )}
          </div>
          
          {/* Cloud Sync Status */}
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            <span>Cloud: Always Active</span>
            {smartFeatures.autoSave.syncStatus === 'syncing' && (
              <span className="text-blue-500">⏳ Syncing...</span>
            )}
            {smartFeatures.autoSave.syncStatus === 'success' && (
              <span className="text-green-500">✅ Synced</span>
            )}
            {smartFeatures.autoSave.syncStatus === 'error' && (
              <span className="text-red-500">❌ Error</span>
            )}
          </div>
          
          {/* Version History Count */}
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
            <span>Versions: {smartFeatures.autoSave.versionHistory.length}/{smartFeatures.autoSave.maxVersions}</span>
          </div>
        </div>
      </div>

      {/* Version History Panel */}
      {smartFeatures.autoSave.versionHistory.length > 0 && (
        <div className="absolute bottom-20 left-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-40 max-w-80">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-700">📚 Version History</h4>
            <button
              onClick={() => setSmartFeatures(prev => ({
                ...prev,
                autoSave: {
                  ...prev.autoSave,
                  versionHistory: []
                }
              }))}
              className="text-gray-500 hover:text-gray-700 text-sm"
            >
              Clear
            </button>
          </div>
          
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {smartFeatures.autoSave.versionHistory.map(version => (
              <div key={version.id} className="p-2 bg-gray-50 rounded border text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{version.description}</p>
                    <p className="text-gray-600">{version.timestamp.toLocaleTimeString()}</p>
                    <p className="text-gray-500">Size: {version.size} bytes</p>
                  </div>
                  <button
                    onClick={() => restoreVersion(version.id)}
                    className="ml-2 px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-xs"
                  >
                    Restore
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Color Palette Picker */}
      {isColorPickerOpen && (
        <div className="color-picker-container absolute top-20 left-4 bg-white border border-gray-300 rounded-lg shadow-xl p-4 z-50 min-w-80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">🎨 Color Palette</h3>
            <button
              onClick={() => setIsColorPickerOpen(false)}
              className="text-gray-500 hover:text-gray-700 text-xl"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Color Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hex Color</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={currentColor}
                  onChange={(e) => {
                    const color = e.target.value
                    if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                      setCurrentColor(color)
                    }
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded font-mono text-sm"
                  placeholder="#000000"
                />
                <div 
                  className="w-10 h-10 rounded border border-gray-300"
                  style={{ backgroundColor: currentColor }}
                />
              </div>
            </div>
            
            {/* RGB Sliders */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">RGB Values</label>
              <div className="space-y-2">
                {[
                  { label: 'Red', color: 'red', key: 'r' },
                  { label: 'Green', color: 'green', key: 'g' },
                  { label: 'Blue', color: 'blue', key: 'b' }
                ].map(({ label, color, key }) => {
                  const hexToRgb = (hex: string) => {
                    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
                    return result ? {
                      r: parseInt(result[1], 16),
                      g: parseInt(result[2], 16),
                      b: parseInt(result[3], 16)
                    } : { r: 0, g: 0, b: 0 }
                  }
                  
                  const rgb = hexToRgb(currentColor)
                  const value = rgb[key as keyof typeof rgb]
                  
                  return (
                    <div key={key} className="flex items-center space-x-2">
                      <span className="text-xs text-gray-600 w-8">{label}</span>
                      <input
                        type="range"
                        min="0"
                        max="255"
                        value={value}
                        onChange={(e) => {
                          const newValue = parseInt(e.target.value)
                          const newRgb = { ...rgb, [key]: newValue }
                          const newHex = `#${newRgb.r.toString(16).padStart(2, '0')}${newRgb.g.toString(16).padStart(2, '0')}${newRgb.b.toString(16).padStart(2, '0')}`
                          setCurrentColor(newHex)
                        }}
                        className="flex-1"
                        style={{ accentColor: color }}
                      />
                      <span className="text-xs text-gray-600 w-8">{value}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            
            {/* Color Presets */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color Presets</label>
              <div className="grid grid-cols-8 gap-1">
                {[
                  // Grays
                  '#000000', '#333333', '#666666', '#999999', '#CCCCCC', '#FFFFFF',
                  // Reds
                  '#FF0000', '#FF3333', '#FF6666', '#FF9999', '#FFCCCC', '#FFE6E6',
                  // Pinks
                  '#FF00FF', '#FF33FF', '#FF66FF', '#FF99FF', '#FFCCFF', '#FFE6FF',
                  // Oranges
                  '#FF8000', '#FF9933', '#FFB366', '#FFCC99', '#FFE6CC', '#FFF2E6',
                  // Yellows
                  '#FFFF00', '#FFFF33', '#FFFF66', '#FFFF99', '#FFFFCC', '#FFFFE6',
                  // Greens
                  '#00FF00', '#33FF33', '#66FF66', '#99FF99', '#CCFFCC', '#E6FFE6',
                  // Cyans
                  '#00FFFF', '#33FFFF', '#66FFFF', '#99FFFF', '#CCFFFF', '#E6FFFF',
                  // Blues
                  '#0000FF', '#3333FF', '#6666FF', '#9999FF', '#CCCCFF', '#E6E6FF',
                  // Purples
                  '#8000FF', '#9933FF', '#B366FF', '#CC99FF', '#E6CCFF', '#F2E6FF',
                  // Browns
                  '#800000', '#993333', '#B36666', '#CC9999', '#E6CCCC', '#F2E6E6'
                ].map(color => (
                  <button
                    key={color}
                    onClick={() => setCurrentColor(color)}
                    className={`w-8 h-8 rounded border ${currentColor === color ? 'ring-2 ring-blue-500' : 'hover:ring-1 ring-gray-300'}`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>
            
            {/* Recent Colors */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Recent Colors</label>
              <div className="flex space-x-1">
                {[
                  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
                  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
                ].map(color => (
                  <button
                    key={color}
                    onClick={() => setCurrentColor(color)}
                    className={`w-6 h-6 rounded border ${currentColor === color ? 'ring-2 ring-blue-500' : 'hover:ring-1 ring-gray-300'}`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>
            
            {/* Color Harmony Tools */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color Harmony</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    // Generate complementary color
                    const hexToRgb = (hex: string) => {
                      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
                      return result ? {
                        r: parseInt(result[1], 16),
                        g: parseInt(result[2], 16),
                        b: parseInt(result[3], 16)
                      } : { r: 0, g: 0, b: 0 }
                    }
                    
                    const rgb = hexToRgb(currentColor)
                    const complementary = `#${(255 - rgb.r).toString(16).padStart(2, '0')}${(255 - rgb.g).toString(16).padStart(2, '0')}${(255 - rgb.b).toString(16).padStart(2, '0')}`
                    setCurrentColor(complementary)
                  }}
                  className="px-3 py-2 bg-blue-100 hover:bg-blue-200 rounded text-sm"
                >
                  Complementary
                </button>
                <button
                  onClick={() => {
                    // Generate analogous colors
                    const hexToHsl = (hex: string) => {
                      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
                      if (!result) return { h: 0, s: 0, l: 0 }
                      
                      const r = parseInt(result[1], 16) / 255
                      const g = parseInt(result[2], 16) / 255
                      const b = parseInt(result[3], 16) / 255
                      
                      const max = Math.max(r, g, b)
                      const min = Math.min(r, g, b)
                      let h = 0, s = 0, l = (max + min) / 2
                      
                      if (max !== min) {
                        const d = max - min
                        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
                        switch (max) {
                          case r: h = (g - b) / d + (g < b ? 6 : 0); break
                          case g: h = (b - r) / d + 2; break
                          case b: h = (r - g) / d + 4; break
                        }
                        h /= 6
                      }
                      
                      return { h: h * 360, s: s * 100, l: l * 100 }
                    }
                    
                    const hsl = hexToHsl(currentColor)
                    const analogous = `hsl(${(hsl.h + 30) % 360}, ${hsl.s}%, ${hsl.l}%)`
                    setCurrentColor(analogous)
                  }}
                  className="px-3 py-2 bg-green-100 hover:bg-green-200 rounded text-sm"
                >
                  Analogous
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 