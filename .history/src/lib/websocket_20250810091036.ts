export interface SyncMessage {
  type: 'whiteboard' | 'text-editor' | 'code-editor' | 'cursor' | 'chat';
  roomId: string;
  userId: string;
  data: any;
  timestamp: number;
}

export interface WhiteboardData {
  action: 'draw' | 'clear' | 'undo';
  path?: any;
  color?: string;
  width?: number;
  tool?: string;
}

export interface TextEditorData {
  content: string;
  selection?: { start: number; end: number };
}

export interface CodeEditorData {
  code: string;
  language: string;
  theme: string;
  selection?: { start: number; end: number };
}

export interface CursorData {
  x: number;
  y: number;
  userId: string;
  username: string;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private roomId: string | null = null;
  private userId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageQueue: SyncMessage[] = [];
  private listeners: Map<string, ((data: any) => void)[]> = new Map();

  constructor() {
    this.setupHeartbeat();
  }

  connect(roomId: string, userId: string, serverUrl: string = 'ws://localhost:3001') {
    this.roomId = roomId;
    this.userId = userId;
    
    try {
      this.ws = new WebSocket(`${serverUrl}/ws/meeting/${roomId}`);
      this.setupEventHandlers();
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
      this.scheduleReconnect();
    }
  }

  private setupEventHandlers() {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
      this.flushMessageQueue();
      
      // Send join message
      this.send({
        type: 'chat',
        roomId: this.roomId!,
        userId: this.userId!,
        data: { action: 'join', username: this.userId },
        timestamp: Date.now()
      });
    };

    this.ws.onmessage = (event) => {
      try {
        const message: SyncMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.scheduleReconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  private handleMessage(message: SyncMessage) {
    // Don't echo back our own messages
    if (message.userId === this.userId) return;

    // Notify listeners
    const listeners = this.listeners.get(message.type);
    if (listeners) {
      listeners.forEach(listener => listener(message.data));
    }
  }

  send(message: SyncMessage) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message if connection is not ready
      this.messageQueue.push(message);
    }
  }

  private flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message);
      }
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        if (this.roomId && this.userId) {
          this.connect(this.roomId, this.userId);
        }
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  private setupHeartbeat() {
    setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
      }
    }, 30000); // Send ping every 30 seconds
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
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: (data: any) => void) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.roomId = null;
    this.userId = null;
    this.listeners.clear();
    this.messageQueue = [];
  }
}

// Export singleton instance
export const websocketService = new WebSocketService(); 