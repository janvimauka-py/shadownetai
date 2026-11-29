// WebRTC Peer Connection Manager for direct browser-to-browser data channels
// Supports manual SDP Offer/Answer signaling or QR-based exchange

export interface WebRTCConnectionState {
  status: 'IDLE' | 'GENERATING_OFFER' | 'AWAITING_ANSWER' | 'CONNECTING' | 'CONNECTED' | 'FAILED' | 'DISCONNECTED';
  localOfferSDP?: string;
  remoteAnswerSDP?: string;
  errorMessage?: string;
}

type StateChangeCallback = (state: WebRTCConnectionState) => void;
type DataCallback = (data: string) => void;

export class WebRTCManager {
  private peerConnection: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private state: WebRTCConnectionState = { status: 'IDLE' };
  private stateListeners: Set<StateChangeCallback> = new Set();
  private dataListeners: Set<DataCallback> = new Set();

  private rtcConfig: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  /**
   * Initializes initiator node: creates RTCPeerConnection, creates DataChannel, generates Offer SDP
   */
  public async createOffer(): Promise<string> {
    this.close();
    this.updateState({ status: 'GENERATING_OFFER' });

    try {
      this.peerConnection = new RTCPeerConnection(this.rtcConfig);

      // Create high-reliability ordered DataChannel for mesh emergency packets
      this.dataChannel = this.peerConnection.createDataChannel('shadow_mesh_channel', {
        ordered: true
      });
      this.bindDataChannel(this.dataChannel);
      this.bindPeerConnection(this.peerConnection);

      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);

      // Wait for ICE candidate gathering to finish so the SDP includes all candidates in one string
      const fullSDP = await this.waitForIceGathering(this.peerConnection);

      this.updateState({
        status: 'AWAITING_ANSWER',
        localOfferSDP: JSON.stringify(fullSDP)
      });

      return JSON.stringify(fullSDP);
    } catch (err: any) {
      this.updateState({
        status: 'FAILED',
        errorMessage: err?.message || 'Failed to generate WebRTC offer'
      });
      throw err;
    }
  }

  /**
   * For the answering device: accepts Offer SDP, creates RTCPeerConnection, generates Answer SDP
   */
  public async acceptOfferAndGenerateAnswer(offerSDPJson: string): Promise<string> {
    this.close();
    this.updateState({ status: 'CONNECTING' });

    try {
      const offer = JSON.parse(offerSDPJson);
      this.peerConnection = new RTCPeerConnection(this.rtcConfig);

      // Listen for incoming DataChannel
      this.peerConnection.ondatachannel = (event) => {
        this.dataChannel = event.channel;
        this.bindDataChannel(this.dataChannel);
      };

      this.bindPeerConnection(this.peerConnection);

      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);

      const fullAnswerSDP = await this.waitForIceGathering(this.peerConnection);

      return JSON.stringify(fullAnswerSDP);
    } catch (err: any) {
      this.updateState({
        status: 'FAILED',
        errorMessage: err?.message || 'Failed to accept offer or produce answer'
      });
      throw err;
    }
  }

  /**
   * For the initiator device: accepts the returned Answer SDP to establish the connection
   */
  public async acceptAnswer(answerSDPJson: string): Promise<void> {
    try {
      if (!this.peerConnection) throw new Error('PeerConnection not initialized');
      const answer = JSON.parse(answerSDPJson);
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
      this.updateState({ status: 'CONNECTING', remoteAnswerSDP: answerSDPJson });
    } catch (err: any) {
      this.updateState({
        status: 'FAILED',
        errorMessage: err?.message || 'Failed to set remote answer'
      });
      throw err;
    }
  }

  /**
   * Sends raw string payload through WebRTC DataChannel
   */
  public send(payload: string): boolean {
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(payload);
      return true;
    }
    return false;
  }

  public isConnected(): boolean {
    return this.state.status === 'CONNECTED';
  }

  public getState(): WebRTCConnectionState {
    return this.state;
  }

  public onStateChange(cb: StateChangeCallback) {
    this.stateListeners.add(cb);
    cb(this.state);
    return () => this.stateListeners.delete(cb);
  }

  public onData(cb: DataCallback) {
    this.dataListeners.add(cb);
    return () => this.dataListeners.delete(cb);
  }

  public close() {
    if (this.dataChannel) {
      this.dataChannel.close();
      this.dataChannel = null;
    }
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    this.updateState({ status: 'IDLE' });
  }

  private bindDataChannel(channel: RTCDataChannel) {
    channel.onopen = () => {
      this.updateState({ status: 'CONNECTED' });
    };
    channel.onclose = () => {
      this.updateState({ status: 'DISCONNECTED' });
    };
    channel.onerror = (e) => {
      console.error('DataChannel error', e);
      this.updateState({ status: 'FAILED', errorMessage: 'DataChannel encountered an error' });
    };
    channel.onmessage = (event) => {
      this.dataListeners.forEach(cb => cb(event.data));
    };
  }

  private bindPeerConnection(pc: RTCPeerConnection) {
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        this.updateState({ status: 'CONNECTED' });
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        this.updateState({ status: 'DISCONNECTED' });
      }
    };
  }

  private waitForIceGathering(pc: RTCPeerConnection): Promise<RTCSessionDescriptionInit> {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') {
        resolve(pc.localDescription!);
        return;
      }
      const checkState = () => {
        if (pc.iceGatheringState === 'complete') {
          pc.removeEventListener('icegatheringstatechange', checkState);
          resolve(pc.localDescription!);
        }
      };
      pc.addEventListener('icegatheringstatechange', checkState);
      // Timeout fallback in case some STUN/TURN hangs
      setTimeout(() => {
        resolve(pc.localDescription!);
      }, 3000);
    });
  }

  private updateState(partial: Partial<WebRTCConnectionState>) {
    this.state = { ...this.state, ...partial };
    this.stateListeners.forEach(cb => cb(this.state));
  }
}

export const webrtcManager = new WebRTCManager();
