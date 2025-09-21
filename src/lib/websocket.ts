export interface SyncMessage {
  type: 'whiteboard' | 'text-editor' | 'code-editor' | 'cursor' | 'chat' | 'webrtc-signal' | 'video-state' | 'audio-state' | 'join' | 'leave' | 'heartbeat' | 'meeting-started' | 'meeting-ended';
  roomId: string;
  userId: string;
  data: any;
  timestamp: number;
}

export interface WebRTCSignal {
  type: 'offer' | 'answer' | 'ice-candidate';
  from: string;
  to: string;
  data: any;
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

export class WebSocketService {
  private socket: WebSocket | null = null;
  private roomId: string | null = null;
  private userId: string | null = null;
  private serverUrl: string = '';
  private listeners: { [key: string]: Function[] } = {}
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnecting = false;
  private messageQueue: SyncMessage[] = [];
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private connectionTimeout: NodeJS.Timeout | null = null;

  constructor() {
    // Set default server URL based on environment
          this.serverUrl = process.env.NODE_ENV === 'production'
        ? 'wss://your-production-domain.com/ws'
        : 'ws://192.168.86.38:8081/ws';
  }

  async connect(roomId: string, userId: string, serverUrl?: string) {
    if (this.isConnecting || this.socket?.readyState === WebSocket.OPEN) {
      return;
    }

    this.isConnecting = true;
    this.roomId = roomId;
    this.userId = userId;
    
    if (serverUrl) {
      this.serverUrl = serverUrl;
    }

    try {
      // Create WebSocket connection
      this.socket = new WebSocket(`${this.serverUrl}?roomId=${roomId}&userId=${userId}`);
      
      // Set up connection timeout
      this.connectionTimeout = setTimeout(() => {
        if (this.socket?.readyState === WebSocket.CONNECTING) {
          this.socket.close();
          this.handleConnectionError('Connection timeout');
        }
      }, 10000);

      // Set up event handlers
      this.socket.onopen = this.handleOpen.bind(this);
      this.socket.onmessage = this.handleMessage.bind(this);
      this.socket.onclose = this.handleClose.bind(this);
      this.socket.onerror = this.handleError.bind(this);

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.handleConnectionError('Failed to create connection');
    }
  }

  private handleOpen(event: Event) {
    console.log('WebSocket connected to room:', this.roomId, 'as user:', this.userId);
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    
    // Clear connection timeout
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }

    // Set up heartbeat
    this.setupHeartbeat();

    // Send join message
    this.send({
      type: 'join',
      roomId: this.roomId!,
      userId: this.userId!,
      data: { timestamp: Date.now() },
      timestamp: Date.now()
    });

    // Flush queued messages
    this.flushMessageQueue();
  }

  private handleMessage(event: MessageEvent) {
    try {
      const message: SyncMessage = JSON.parse(event.data);
      console.log('Received message:', message);

      // Route message to appropriate listeners
      this.routeMessage(message);

    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  private handleClose(event: CloseEvent) {
    console.log('WebSocket disconnected:', event.code, event.reason);
    this.isConnecting = false;
    
    // Clear heartbeat
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    // Clear connection timeout
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }

    // Attempt reconnection if not a clean close
    if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
      this.attemptReconnection();
    }
  }

  private handleError(event: Event) {
    console.error('WebSocket error:', event);
    this.handleConnectionError('WebSocket error occurred');
  }

  private handleConnectionError(reason: string) {
    console.error('Connection error:', reason);
    this.isConnecting = false;
    
    // Clear connection timeout
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }

    // Attempt reconnection
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.attemptReconnection();
    }
  }

  private async attemptReconnection() {
    if (this.isConnecting || !this.roomId || !this.userId) {
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Attempting reconnection ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms`);
    
    setTimeout(() => {
      if (this.roomId && this.userId) {
        this.connect(this.roomId, this.userId);
      }
    }, delay);
  }

  private setupHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.send({
          type: 'heartbeat',
          roomId: this.roomId!,
          userId: this.userId!,
          data: { timestamp: Date.now() },
          timestamp: Date.now()
        });
      }
    }, 30000); // Send heartbeat every 30 seconds
  }

  private routeMessage(message: SyncMessage) {
    // Don't process our own messages
    if (message.userId === this.userId) {
      return;
    }

    // Route based on message type
    switch (message.type) {
      case 'whiteboard':
        this.emit('whiteboard', message.data);
        break;
      case 'text-editor':
        this.emit('text-editor', message.data);
        break;
      case 'code-editor':
        this.emit('code-editor', message.data);
        break;
      case 'cursor':
        this.emit('cursor', message.data);
        break;
      case 'chat':
        this.emit('chat', message.data);
        break;
      case 'webrtc-signal':
        this.emit('webrtc-signal', message.data);
        break;
      case 'video-state':
        this.emit('video-state', message.data);
        break;
      case 'audio-state':
        this.emit('audio-state', message.data);
        break;
      case 'join':
        this.emit('participant-joined', message.data);
        break;
      case 'leave':
        this.emit('participant-left', message.data);
        break;
      case 'meeting-started':
        this.emit('meeting-started', message.data);
        break;
      case 'meeting-ended':
        this.emit('meeting-ended', message.data);
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  disconnect() {
    if (this.socket) {
      // Send leave message before disconnecting
      if (this.socket.readyState === WebSocket.OPEN) {
        this.send({
          type: 'leave',
          roomId: this.roomId!,
          userId: this.userId!,
          data: { timestamp: Date.now() },
          timestamp: Date.now()
        });
      }
      
      this.socket.close(1000, 'User disconnected');
      this.socket = null;
    }

    // Clear intervals and timeouts
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }

    this.isConnecting = false;
    this.roomId = null;
    this.userId = null;
    
    console.log('WebSocket disconnected');
  }

  send(message: SyncMessage) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      // Queue message if not connected
      this.messageQueue.push(message);
    }
  }

  private flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message && this.socket?.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify(message));
      }
    }
  }

  // Event handling methods
  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Function) {
    const listeners = this.listeners[event];
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  // Specific message sending methods
  sendWhiteboardData(data: any) {
    this.send({
      type: 'whiteboard',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  sendTextEditorData(data: any) {
    this.send({
      type: 'text-editor',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  sendCodeEditorData(data: any) {
    this.send({
      type: 'code-editor',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  sendCursorData(data: any) {
    this.send({
      type: 'cursor',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  sendChatMessage(message: string) {
    this.send({
      type: 'chat',
      roomId: this.roomId!,
      userId: this.userId!,
      data: { message },
      timestamp: Date.now()
    });
  }

  sendWebRTCSignal(signal: WebRTCSignal) {
    this.send({
      type: 'webrtc-signal',
      roomId: this.roomId!,
      userId: this.userId!,
      data: signal,
      timestamp: Date.now()
    });
  }

  sendVideoState(data: { roomId: string; userId: string; isVideoEnabled: boolean; timestamp: number }) {
    this.send({
      type: 'video-state',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  sendAudioState(data: { roomId: string; userId: string; isAudioEnabled: boolean; timestamp: number }) {
    this.send({
      type: 'audio-state',
      roomId: this.roomId!,
      userId: this.userId!,
      data,
      timestamp: Date.now()
    });
  }

  // Compatibility methods for existing code
  syncWhiteboard(data: any) {
    this.sendWhiteboardData(data);
  }

  syncTextEditor(data: any) {
    this.sendTextEditorData(data);
  }

  syncCodeEditor(data: any) {
    this.sendCodeEditorData(data);
  }

  syncCursor(data: any) {
    this.sendCursorData(data);
  }

  // Whiteboard subscription methods
  subscribeToWhiteboard(roomId: string, callback: Function) {
    this.on('whiteboard', callback);
  }

  unsubscribeFromWhiteboard(roomId: string) {
    // Remove all whiteboard listeners
    delete this.listeners['whiteboard'];
  }

  // Collaborator methods
  onCollaboratorJoin(roomId: string, joinCallback: Function, leaveCallback: Function) {
    this.on('participant-joined', joinCallback);
    this.on('participant-left', leaveCallback);
  }

  // WebRTC signal handling
  onWebRTCSignal(roomId: string, callback: Function) {
    this.on('webrtc-signal', callback);
  }

  // Connection status
  isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  getConnectionState(): string {
    if (!this.socket) return 'disconnected';
    
    switch (this.socket.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      case WebSocket.CLOSING:
        return 'closing';
      case WebSocket.CLOSED:
        return 'closed';
      default:
        return 'unknown';
    }
  }
}

// Export singleton instance
export const websocketService = new WebSocketService(); 