export interface SyncMessage {
  type: 'whiteboard' | 'text-editor' | 'code-editor' | 'cursor' | 'chat' | 'webrtc-signal' | 'video-state' | 'audio-state';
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

export class MockWebSocketService {
  private roomId: string | null = null;
  private userId: string | null = null;
  private listeners: { [key: string]: Function[] } = {}
  private whiteboardListeners: { [roomId: string]: Function } = {}
  private collaboratorListeners: { [roomId: string]: { join: Function, leave: Function } } = {}
  private webrtcListeners: { [roomId: string]: Function } = {}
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
      console.log(`Connected to room: ${roomId} as user: ${userId}`);
      
      // Simulate other participants joining
      this.simulateParticipantsJoining();
    }, 1000);
  }

  private simulateParticipantsJoining() {
    if (!this.roomId) return;
    
    // Simulate other participant joining after a delay
    setTimeout(() => {
      const otherParticipant = this.userId === 'Tutor' ? 'Student' : 'Tutor';
      console.log(`${otherParticipant} joined the meeting`);
      
      // Notify about new participant
      this.emit('webrtc-signal', {
        type: 'participant-joined',
        from: otherParticipant,
        to: this.userId,
        data: { participantId: otherParticipant }
      });
    }, 2000);
  }

  disconnect() {
    this.isConnected = false;
    this.roomId = null;
    this.userId = null;
    
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
    
    console.log('Disconnected from WebSocket');
  }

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

  emit(event: string, data: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  // WebRTC signaling methods
  sendWebRTCSignal(signal: WebRTCSignal) {
    if (this.isConnected) {
      console.log('Sending WebRTC signal:', signal);
      
      // In a real implementation, this would send the signal to the server
      // For now, we'll simulate the signal being received by the other participant
      setTimeout(() => {
        this.emit('webrtc-signal', {
          ...signal,
          from: signal.to,
          to: signal.from
        });
      }, 100);
    } else {
      this.messageQueue.push({
        type: 'webrtc-signal',
        roomId: this.roomId!,
        userId: this.userId!,
        data: signal,
        timestamp: Date.now()
      });
    }
  }

  onWebRTCSignal(roomId: string, callback: Function) {
    this.webrtcListeners[roomId] = callback;
  }

  // Enhanced event handling for different component types
  private handleComponentEvent(eventType: string, data: any) {
    // Route events to appropriate listeners based on type
    switch (eventType) {
      case 'whiteboard':
        if (this.whiteboardListeners[this.roomId!]) {
          this.whiteboardListeners[this.roomId!](data);
        }
        break;
      case 'text-editor':
      case 'textEditorSync':
        this.emit('text-editor', data);
        break;
      case 'code-editor':
      case 'codeEditorSync':
        this.emit('code-editor', data);
        break;
      case 'cursor':
        this.emit('cursor', data);
        break;
      case 'chat':
        this.emit('chat', data);
        break;
      case 'collaboratorJoin':
        this.emit('collaboratorJoin', data);
        break;
      case 'collaboratorLeave':
        this.emit('collaboratorLeave', data);
        break;
      default:
        this.emit(eventType, data);
    }
  }

  // Existing methods for other features
  onWhiteboard(roomId: string, callback: Function) {
    this.whiteboardListeners[roomId] = callback;
  }

  onCollaboratorJoin(roomId: string, joinCallback: Function, leaveCallback: Function) {
    this.collaboratorListeners[roomId] = { join: joinCallback, leave: leaveCallback };
  }

  onCollaboratorLeave(roomId: string, callback: Function) {
    if (this.collaboratorListeners[roomId]) {
      this.collaboratorListeners[roomId].leave = callback;
    }
  }

  sendWhiteboardData(data: any) {
    if (this.isConnected) {
      console.log('Sending whiteboard data:', data);
      this.handleComponentEvent('whiteboard', data);
    } else {
      this.messageQueue.push({
        type: 'whiteboard',
        roomId: this.roomId!,
        userId: this.userId!,
        data,
        timestamp: Date.now()
      });
    }
  }

  sendTextEditorData(data: any) {
    if (this.isConnected) {
      console.log('Sending text editor data:', data);
      this.handleComponentEvent('text-editor', data);
    } else {
      this.messageQueue.push({
        type: 'text-editor',
        roomId: this.roomId!,
        userId: this.userId!,
        data,
        timestamp: Date.now()
      });
    }
  }

  sendCodeEditorData(data: any) {
    if (this.isConnected) {
      console.log('Sending code editor data:', data);
      this.handleComponentEvent('code-editor', data);
    } else {
      this.messageQueue.push({
        type: 'code-editor',
        roomId: this.roomId!,
        userId: this.userId!,
        data,
        timestamp: Date.now()
      });
    }
  }

  sendCursorData(data: any) {
    if (this.isConnected) {
      console.log('Sending cursor data:', data);
      this.handleComponentEvent('cursor', data);
    } else {
      this.messageQueue.push({
        type: 'cursor',
        roomId: this.roomId!,
        userId: this.userId!,
        data,
        timestamp: Date.now()
      });
    }
  }

  sendChatMessage(message: string) {
    if (this.isConnected) {
      console.log('Sending chat message:', message);
      this.handleComponentEvent('chat', { message });
    } else {
      this.messageQueue.push({
        type: 'chat',
        roomId: this.roomId!,
        userId: this.userId!,
        data: { message },
        timestamp: Date.now()
      });
    }
  }

  // Video and Audio state synchronization
  sendVideoState(data: { roomId: string; userId: string; isVideoEnabled: boolean; timestamp: number }) {
    if (this.isConnected) {
      console.log('Sending video state:', data);
      this.emit('video-state', data);
    } else {
      this.messageQueue.push({
        type: 'video-state',
        roomId: this.roomId!,
        userId: this.userId!,
        data,
        timestamp: Date.now()
      });
    }
  }

  sendAudioState(data: { roomId: string; userId: string; isAudioEnabled: boolean; timestamp: number }) {
    if (this.isConnected) {
      console.log('Sending audio state:', data);
      this.emit('audio-state', data);
    } else {
      this.messageQueue.push({
        type: 'audio-state',
        roomId: this.roomId!,
        userId: this.userId!,
        data,
        timestamp: Date.now()
      });
    }
  }

  // Additional compatibility methods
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

  // Handle different event naming conventions
  syncRecording(data: any) {
    // For screen recording sync
    if (this.isConnected) {
      console.log('Sending recording data:', data);
      this.emit('recording', data);
    }
  }

  // Enhanced event routing for different naming conventions
  private routeEvent(eventName: string, data: any) {
    // Map different event names to standard ones
    const eventMap: { [key: string]: string } = {
      'textEditorSync': 'text-editor',
      'codeEditorSync': 'code-editor',
      'whiteboardSync': 'whiteboard',
      'cursorSync': 'cursor'
    };

    const standardEvent = eventMap[eventName] || eventName;
    this.handleComponentEvent(standardEvent, data);
  }

  subscribeToWhiteboard(roomId: string, callback: Function) {
    this.onWhiteboard(roomId, callback);
  }

  subscribeToCollaborators(roomId: string, onJoin: Function, onLeave: Function) {
    this.onCollaboratorJoin(roomId, onJoin, onLeave);
  }

  unsubscribeFromWhiteboard(roomId: string) {
    delete this.whiteboardListeners[roomId];
  }

  unsubscribeFromCollaborators(roomId: string) {
    delete this.collaboratorListeners[roomId];
  }

  private flushMessageQueue() {
    this.messageQueue.forEach(message => {
      console.log('Flushing queued message:', message);
      // Process queued messages
    });
    this.messageQueue = [];
  }
}

// Export singleton instance
export const websocketService = new MockWebSocketService(); 