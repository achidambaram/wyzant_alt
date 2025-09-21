export interface WebRTCPeer {
  id: string
  name: string
  peerConnection: RTCPeerConnection
  stream?: MediaStream
}

export class WebRTCService {
  private localStream: MediaStream | null = null
  private peers: Map<string, WebRTCPeer> = new Map()
  private onTrackCallback?: (peerId: string, stream: MediaStream) => void
  private onPeerDisconnectedCallback?: (peerId: string) => void

  private rtcConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' }
    ]
  }

  async initializeLocalStream(): Promise<MediaStream> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      })
      return this.localStream
    } catch (error) {
      console.error('Failed to get user media:', error)
      throw error
    }
  }

  createPeerConnection(peerId: string, peerName: string): RTCPeerConnection {
    const peerConnection = new RTCPeerConnection(this.rtcConfig)
    
    // Add local stream tracks to the peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, this.localStream!)
      })
    }

    // Handle incoming tracks from remote peer
    peerConnection.ontrack = (event) => {
      console.log('Received remote track:', event)
      if (this.onTrackCallback) {
        this.onTrackCallback(peerId, event.streams[0])
      }
    }

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('New ICE candidate:', event.candidate)
        // In a real app, you would send this to the remote peer via signaling server
      }
    }

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log('Connection state changed:', peerConnection.connectionState)
      if (peerConnection.connectionState === 'failed' || 
          peerConnection.connectionState === 'disconnected') {
        this.removePeer(peerId)
      }
    }

    // Store the peer
    this.peers.set(peerId, {
      id: peerId,
      name: peerName,
      peerConnection
    })

    return peerConnection
  }

  async createOffer(peerId: string): Promise<RTCSessionDescriptionInit> {
    const peer = this.peers.get(peerId)
    if (!peer) {
      throw new Error('Peer not found')
    }

    try {
      const offer = await peer.peerConnection.createOffer()
      await peer.peerConnection.setLocalDescription(offer)
      return offer
    } catch (error) {
      console.error('Failed to create offer:', error)
      throw error
    }
  }

  async createAnswer(peerId: string): Promise<RTCSessionDescriptionInit> {
    const peer = this.peers.get(peerId)
    if (!peer) {
      throw new Error('Peer not found')
    }

    try {
      const answer = await peer.peerConnection.createAnswer()
      await peer.peerConnection.setLocalDescription(answer)
      return answer
    } catch (error) {
      console.error('Failed to create answer:', error)
      throw error
    }
  }

  async setRemoteDescription(peerId: string, description: RTCSessionDescriptionInit): Promise<void> {
    const peer = this.peers.get(peerId)
    if (!peer) {
      throw new Error('Peer not found')
    }

    try {
      await peer.peerConnection.setRemoteDescription(description)
    } catch (error) {
      console.error('Failed to set remote description:', error)
      throw error
    }
  }

  async addIceCandidate(peerId: string, candidate: RTCIceCandidateInit): Promise<void> {
    const peer = this.peers.get(peerId)
    if (!peer) {
      throw new Error('Peer not found')
    }

    try {
      await peer.peerConnection.addIceCandidate(candidate)
    } catch (error) {
      console.error('Failed to add ICE candidate:', error)
      throw error
    }
  }

  removePeer(peerId: string): void {
    const peer = this.peers.get(peerId)
    if (peer) {
      peer.peerConnection.close()
      this.peers.delete(peerId)
      
      if (this.onPeerDisconnectedCallback) {
        this.onPeerDisconnectedCallback(peerId)
      }
    }
  }

  getPeer(peerId: string): WebRTCPeer | undefined {
    return this.peers.get(peerId)
  }

  getAllPeers(): WebRTCPeer[] {
    return Array.from(this.peers.values())
  }

  onTrack(callback: (peerId: string, stream: MediaStream) => void): void {
    this.onTrackCallback = callback
  }

  onPeerDisconnected(callback: (peerId: string) => void): void {
    this.onPeerDisconnectedCallback = callback
  }

  cleanup(): void {
    // Close all peer connections
    this.peers.forEach(peer => {
      peer.peerConnection.close()
    })
    this.peers.clear()

    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop())
      this.localStream = null
    }
  }

  // Utility methods for testing
  async simulateRemotePeer(peerId: string, peerName: string): Promise<MediaStream> {
    // Create a mock remote stream for testing
    const mockStream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 720 },
      audio: true
    })

    // Mute the mock stream to avoid feedback
    mockStream.getAudioTracks().forEach(track => {
      track.enabled = false
    })

    // Create a peer connection for this mock peer
    this.createPeerConnection(peerId, peerName)

    return mockStream
  }
}

export const webrtcService = new WebRTCService() 