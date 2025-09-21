# Real-Time Synchronization Setup

This document explains how to set up and use the real-time synchronization features for the tutoring platform.

## Features Implemented

### ✅ Real-Time Video/Audio State Sync
- Camera on/off state is synchronized between student and tutor
- Microphone mute/unmute state is synchronized between participants
- Visual indicators show when remote participant has camera/mic disabled

### ✅ Real-Time Whiteboard Synchronization
- Drawing actions are synchronized in real-time
- Text elements are synchronized between participants
- Math elements are synchronized between participants
- Canvas clearing is synchronized between participants

### ✅ WebSocket Communication
- Real-time messaging between participants
- Automatic reconnection with exponential backoff
- Heartbeat mechanism to maintain connections
- Room-based participant management

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the WebSocket Server

In a separate terminal, run:

```bash
npm run ws
```

This will start the WebSocket server on port 3001.

### 3. Start the Next.js Development Server

In another terminal, run:

```bash
npm run dev
```

This will start the Next.js app on port 3000.

### 4. Test Real-Time Features

1. Open two browser windows/tabs
2. Navigate to the same meeting room in both windows
3. Test the following features:

#### Video/Audio State Sync
- Turn camera on/off in one window
- Verify the state change appears in the other window
- Mute/unmute microphone in one window
- Verify the state change appears in the other window

#### Whiteboard Synchronization
- Draw on the whiteboard in one window
- Verify the drawing appears in the other window
- Add text elements in one window
- Verify the text appears in the other window
- Clear the canvas in one window
- Verify the canvas is cleared in the other window

## Architecture

### WebSocket Service (`src/lib/websocket.ts`)
- Handles real-time communication between participants
- Manages room-based connections
- Provides automatic reconnection
- Routes messages to appropriate components

### WebRTC Service (`src/lib/webrtc.ts`)
- Manages peer-to-peer video/audio connections
- Handles camera/microphone state changes
- Synchronizes media stream states between participants

### Video Meeting Component (`src/components/VideoMeeting.tsx`)
- Displays local and remote video streams
- Shows real-time camera/mic state indicators
- Handles local media controls
- Synchronizes state changes with remote participants

### Whiteboard Component (`src/components/Whiteboard.tsx`)
- Provides collaborative drawing surface
- Synchronizes all drawing actions in real-time
- Supports text, math, and image elements
- Maintains undo/redo functionality

## Message Types

The WebSocket service handles the following message types:

- `join` - Participant joining a room
- `leave` - Participant leaving a room
- `video-state` - Camera state changes
- `audio-state` - Microphone state changes
- `whiteboard` - Drawing and whiteboard actions
- `text-editor` - Text editor synchronization
- `code-editor` - Code editor synchronization
- `cursor` - Cursor position synchronization
- `chat` - Chat message synchronization
- `webrtc-signal` - WebRTC signaling messages
- `heartbeat` - Connection health monitoring

## Troubleshooting

### WebSocket Connection Issues
1. Ensure the WebSocket server is running (`npm run ws`)
2. Check that port 3001 is not blocked by firewall
3. Verify the WebSocket URL in the browser console

### Video/Audio Sync Issues
1. Check browser permissions for camera/microphone
2. Verify WebRTC is supported in the browser
3. Check console for WebRTC connection errors

### Whiteboard Sync Issues
1. Verify WebSocket connection is established
2. Check console for synchronization messages
3. Ensure both participants are in the same room

## Production Deployment

For production deployment:

1. **WebSocket Server**: Deploy the WebSocket server to a dedicated server or use a service like:
   - AWS WebSocket API Gateway
   - Azure WebSocket Service
   - Google Cloud WebSocket
   - Socket.IO with Redis adapter

2. **Environment Variables**: Update the WebSocket URL in production:
   ```typescript
   this.serverUrl = process.env.NODE_ENV === 'production' 
     ? 'wss://your-production-domain.com/ws'
     : 'ws://localhost:3001/ws';
   ```

3. **Scaling**: For multiple WebSocket servers, implement:
   - Redis pub/sub for cross-server communication
   - Load balancing for WebSocket connections
   - Session persistence across server restarts

## Security Considerations

1. **Authentication**: Implement proper authentication for WebSocket connections
2. **Room Access Control**: Validate room access permissions
3. **Message Validation**: Validate all incoming WebSocket messages
4. **Rate Limiting**: Implement rate limiting for WebSocket messages
5. **HTTPS/WSS**: Use secure WebSocket connections in production

## Performance Optimization

1. **Message Batching**: Batch multiple drawing actions for better performance
2. **Compression**: Compress large whiteboard data
3. **Connection Pooling**: Reuse WebSocket connections when possible
4. **Message Queuing**: Queue messages during connection issues

## Future Enhancements

1. **Screen Sharing**: Real-time screen sharing synchronization
2. **File Transfer**: Secure file sharing between participants
3. **Recording**: Session recording with synchronization
4. **Chat History**: Persistent chat message storage
5. **Whiteboard History**: Undo/redo across participants
6. **Multi-room Support**: Support for multiple concurrent sessions 