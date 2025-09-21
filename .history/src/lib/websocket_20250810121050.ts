export interface SyncMessage {
  type: 'whiteboard' | 'text-editor' | 'code-editor' | 'cursor' | 'chat';
  roomId: string;
  userId: string;
  data: any;
  timestamp: number;
}

export interface WhiteboardData {
  action: 'draw' | 'clear' | 'undo' | 'addText' | 'addMath';
  path?: any;
  color?: string;
  width?: number;
  tool?: string;
  textElement?: {
    id: string;
    x: number;
    y: number;
    text: string;
    color: string;
    fontSize: number;
    fontFamily: string;
    userId: string;
    timestamp: number;
  };
  mathElement?: {
    id: string;
    x: number;
    y: number;
    latex: string;
    color: string;
    fontSize: number;
    userId: string;
    timestamp: number;
  };
  userId: string;
}

export interface TextEditorData {
  content: string;
  selection?: { start: number; end: number };
}

export interface CodeEditorData {
  code: string;
  language: string;
  theme: string;
  userId: string;
  selection?: { line: number; ch: number };
}

export interface CursorData {
  x: number;
  y: number;
  userId: string;
  username: string;
}

export interface CollaboratorData {
  userId: string;
  name: string;
  cursor: { line: number; ch: number };
}

export interface LivePreviewData {
  html?: string;
  css?: string;
  javascript?: string;
  result?: string;
}

export class MockWebSocketService {
  private roomId: string | null = null;
  private userId: string | null = null;
  private listeners: { [key: string]: Function[] } = {}
  private whiteboardListeners: { [roomId: string]: Function } = {}
  private collaboratorListeners: { [roomId: string]: { join: Function, leave: Function } } = {}
  private isConnected = false;
  private messageQueue: SyncMessage[] = [];
  private mockInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.setupMockConnection();
  }

  private setupMockConnection() {
    // Simulate connection delay
    setTimeout(() => {
      this.isConnected = true;
      this.flushMessageQueue();
      console.log('Mock WebSocket connected');
    }, 1000);
  }

  connect(roomId: string, userId: string, serverUrl: string = 'ws://localhost:3001') {
    this.roomId = roomId;
    this.userId = userId;
    
    // Simulate connection
    setTimeout(() => {
      this.isConnected = true;
      this.flushMessageQueue();
      console.log(`Mock WebSocket connected to room ${roomId} as ${userId}`);
    }, 500);
  }

  private flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.broadcastMessage(message);
      }
    }
  }

  private broadcastMessage(message: SyncMessage) {
    // Simulate broadcasting to other participants
    // In a real implementation, this would send to a WebSocket server
    console.log('Broadcasting message:', message);
    
    // Simulate network delay and then notify listeners
    setTimeout(() => {
      const listeners = this.listeners[message.type];
      if (listeners) {
        listeners.forEach(listener => {
          // Only notify if it's not our own message
          if (message.userId !== this.userId) {
            listener(message.data);
          }
        });
      }
    }, 100 + Math.random() * 200); // Random delay between 100-300ms
  }

  send(message: SyncMessage) {
    if (this.isConnected) {
      this.broadcastMessage(message);
    } else {
      // Queue message if connection is not ready
      this.messageQueue.push(message);
    }
  }

  // Public methods for different types of synchronization
  syncWhiteboard(data: WhiteboardData) {
    this.send({
      type: 'whiteboard',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  syncTextEditor(data: TextEditorData) {
    this.send({
      type: 'text-editor',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  syncCodeEditor(data: CodeEditorData) {
    this.send({
      type: 'code-editor',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  syncCursor(data: CursorData) {
    this.send({
      type: 'cursor',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  // Event listener management
  on(event: string, callback: (data: any) => void) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event]!.push(callback);
  }

  off(event: string, callback: (data: any) => void) {
    const listeners = this.listeners[event];
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  subscribeToWhiteboard(roomId: string, callback: Function) {
    this.whiteboardListeners[roomId] = callback
  }

  subscribeToCollaborators(roomId: string, onJoin: Function, onLeave: Function) {
    this.collaboratorListeners[roomId] = { join: onJoin, leave: onLeave }
  }

  unsubscribeFromWhiteboard(roomId: string) {
    delete this.whiteboardListeners[roomId]
  }

  unsubscribeFromCollaborators(roomId: string) {
    delete this.collaboratorListeners[roomId]
  }

  disconnect() {
    this.isConnected = false;
    this.roomId = null;
    this.userId = null;
    this.listeners = {};
    this.whiteboardListeners = {};
    this.collaboratorListeners = {};
    this.messageQueue = [];
    
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
  }
}

// Export singleton instance
export const websocketService = new MockWebSocketService(); 