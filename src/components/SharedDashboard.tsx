'use client'

import { useState, useRef, useEffect } from 'react'
import { 
  DocumentTextIcon,
  CalculatorIcon,
  ChartBarIcon,
  ClipboardDocumentIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/react/24/outline'

interface SharedDashboardProps {
  isHost: boolean
  onClose: () => void
}

interface Note {
  id: string
  content: string
  timestamp: Date
  author: string
}

interface Task {
  id: string
  title: string
  completed: boolean
  timestamp: Date
}

export default function SharedDashboard({ isHost, onClose }: SharedDashboardProps) {
  const [activeTab, setActiveTab] = useState<'notes' | 'tasks' | 'calculator' | 'resources'>('notes')
  const [notes, setNotes] = useState<Note[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [newNote, setNewNote] = useState('')
  const [newTask, setNewTask] = useState('')
  const [calculatorInput, setCalculatorInput] = useState('')
  const [calculatorResult, setCalculatorResult] = useState('')

  const notesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    notesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [notes])

  const addNote = () => {
    if (newNote.trim()) {
      const note: Note = {
        id: Date.now().toString(),
        content: newNote.trim(),
        timestamp: new Date(),
        author: 'You'
      }
      setNotes(prev => [...prev, note])
      setNewNote('')
    }
  }

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(note => note.id !== id))
  }

  const addTask = () => {
    if (newTask.trim()) {
      const task: Task = {
        id: Date.now().toString(),
        title: newTask.trim(),
        completed: false,
        timestamp: new Date()
      }
      setTasks(prev => [...prev, task])
      setNewTask('')
    }
  }

  const toggleTask = (id: string) => {
    setTasks(prev => 
      prev.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    )
  }

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id))
  }

  const calculateResult = () => {
    try {
      // Safe evaluation of mathematical expressions
      const sanitizedInput = calculatorInput.replace(/[^0-9+\-*/().\s]/g, '')
      const result = eval(sanitizedInput)
      setCalculatorResult(result.toString())
    } catch (error) {
      setCalculatorResult('Error')
    }
  }

  const renderNotes = () => (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <input
          type="text"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addNote()}
          placeholder="Add a note..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={addNote}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto">
        {notes.map((note) => (
          <div key={note.id} className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-800">{note.content}</p>
                <div className="flex items-center space-x-2 mt-2 text-xs text-gray-500">
                  <span>{note.author}</span>
                  <span>•</span>
                  <span>{note.timestamp.toLocaleTimeString()}</span>
                </div>
              </div>
              {isHost && (
                <button
                  onClick={() => deleteNote(note.id)}
                  className="text-red-500 hover:text-red-700 ml-2"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={notesEndRef} />
      </div>
    </div>
  )

  const renderTasks = () => (
    <div className="space-y-4">
      <div className="flex space-x-2">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add a task..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={addTask}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {tasks.map((task) => (
          <div key={task.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className={`flex-1 ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
              {task.title}
            </span>
            {isHost && (
              <button
                onClick={() => deleteTask(task.id)}
                className="text-red-500 hover:text-red-700"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )

  const renderCalculator = () => (
    <div className="space-y-4">
      <div className="bg-gray-100 p-4 rounded-lg">
        <input
          type="text"
          value={calculatorInput}
          onChange={(e) => setCalculatorInput(e.target.value)}
          placeholder="Enter calculation..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right text-lg font-mono"
        />
        {calculatorResult && (
          <div className="mt-2 text-right text-2xl font-bold text-blue-600">
            = {calculatorResult}
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'].map((btn) => (
          <button
            key={btn}
            onClick={() => {
              if (btn === '=') {
                calculateResult()
              } else {
                setCalculatorInput(prev => prev + btn)
              }
            }}
            className={`p-3 text-lg font-semibold rounded-lg transition-colors ${
              btn === '=' 
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            {btn}
          </button>
        ))}
      </div>

      <button
        onClick={() => setCalculatorInput('')}
        className="w-full px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
      >
        Clear
      </button>
    </div>
  )

  const renderResources = () => (
    <div className="space-y-4">
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">Quick Resources</h4>
        <div className="space-y-2 text-sm text-blue-800">
          <p>• Upload documents and images</p>
          <p>• Share links to educational materials</p>
          <p>• Access previous session notes</p>
        </div>
      </div>

      <div className="text-center text-gray-500 py-8">
        <DocumentTextIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>Resource sharing coming soon!</p>
        <p className="text-sm">Upload and share files during your session</p>
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Shared Dashboard</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <div className="flex">
            {[
              { id: 'notes', label: 'Notes', icon: DocumentTextIcon },
              { id: 'tasks', label: 'Tasks', icon: ClipboardDocumentIcon },
              { id: 'calculator', label: 'Calculator', icon: CalculatorIcon },
              { id: 'resources', label: 'Resources', icon: ChartBarIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="h-5 w-5 inline mr-2" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {activeTab === 'notes' && renderNotes()}
          {activeTab === 'tasks' && renderTasks()}
          {activeTab === 'calculator' && renderCalculator()}
          {activeTab === 'resources' && renderResources()}
        </div>
      </div>
    </div>
  )
} 