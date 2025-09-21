export interface WebRTCPeer {
  id: string
  name: string
  peerConnection: RTCPeerConnection
  stream?: MediaStream
  isVideoEnabled: boolean
  isAudioEnabled: boolean
}

export class WebRTCService {
  private localStream: MediaStream | null = null
  private peers: Map<string, WebRTCPeer> = new Map()
  private onTrackCallback?: (peerId: string, stream: MediaStream) => void
  private onPeerDisconnectedCallback?: (peerId: string) => void
  private onPeerStateChangeCallback?: (peerId: string, state: { isVideoEnabled: boolean; isAudioEnabled: boolean }) => void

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
      peerConnection,
      isVideoEnabled: true,
      isAudioEnabled: true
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

  // Update peer state (video/audio enabled/disabled)
  updatePeerState(peerId: string, state: { isVideoEnabled?: boolean; isAudioEnabled?: boolean }) {
    const peer = this.peers.get(peerId)
    if (peer) {
      if (state.isVideoEnabled !== undefined) {
        peer.isVideoEnabled = state.isVideoEnabled
      }
      if (state.isAudioEnabled !== undefined) {
        peer.isAudioEnabled = state.isAudioEnabled
      }

      // Notify about state change
      if (this.onPeerStateChangeCallback) {
        this.onPeerStateChangeCallback(peerId, {
          isVideoEnabled: peer.isVideoEnabled,
          isAudioEnabled: peer.isAudioEnabled
        })
      }
    }
  }

  // Get peer state
  getPeerState(peerId: string): { isVideoEnabled: boolean; isAudioEnabled: boolean } | null {
    const peer = this.peers.get(peerId)
    if (peer) {
      return {
        isVideoEnabled: peer.isVideoEnabled,
        isAudioEnabled: peer.isAudioEnabled
      }
    }
    return null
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

  onPeerStateChange(callback: (peerId: string, state: { isVideoEnabled: boolean; isAudioEnabled: boolean }) => void): void {
    this.onPeerStateChangeCallback = callback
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

  // Get local stream
  getLocalStream(): MediaStream | null {
    return this.localStream
  }

  // Update local stream tracks (for camera/mic state changes)
  updateLocalStreamTracks(videoEnabled: boolean, audioEnabled: boolean) {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0]
      const audioTrack = this.localStream.getAudioTracks()[0]

      if (videoTrack) {
        videoTrack.enabled = videoEnabled
      }
      if (audioTrack) {
        audioTrack.enabled = audioEnabled
      }

      // Update all peer connections with new track states
      this.peers.forEach(peer => {
        // The tracks are automatically updated since they reference the same MediaStreamTrack objects
        console.log(`Updated peer ${peer.id} tracks - Video: ${videoEnabled}, Audio: ${audioEnabled}`)
      })
    }
  }
}

export const webrtcService = new WebRTCService() 