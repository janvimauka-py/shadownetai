import { MeshPacket, PeerNode, DeliveryStatus, ActivityLogEvent } from '../types';
import { storageService } from './storageService';

type PacketCallback = (packet: MeshPacket) => void;
type PeerStatusCallback = (peers: PeerNode[]) => void;
type ActivityCallback = (event: ActivityLogEvent) => void;

class MeshEngine {
  private localNodeId: string = '';
  private localNodeName: string = '';
  private seenPacketIds: Set<string> = new Set();
  private packetQueue: MeshPacket[] = [];
  private peers: Map<string, PeerNode> = new Map();
  private broadcastChannel: BroadcastChannel | null = null;
  private packetListeners: Set<PacketCallback> = new Set();
  private peerListeners: Set<PeerStatusCallback> = new Set();
  private activityListeners: Set<ActivityCallback> = new Set();
  private isInitialized = false;

  constructor() {
    // Will be initialized when user profile is loaded
  }

  public init(nodeId: string, nodeName: string) {
    if (this.isInitialized && this.localNodeId === nodeId) return;
    
    this.localNodeId = nodeId;
    this.localNodeName = nodeName;
    this.isInitialized = true;

    // Load queued packets from storage
    this.packetQueue = storageService.getQueue();

    // Setup Cross-Tab Real Mesh BroadcastChannel for instant local multi-device testing
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        if (this.broadcastChannel) this.broadcastChannel.close();
        this.broadcastChannel = new BroadcastChannel('shadow_mesh_bus');
        this.broadcastChannel.onmessage = (event) => {
          this.handleIncomingRawPacket(event.data);
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel not available', e);
    }

    // Populate Initial Discovered Nodes
    this.initDefaultPeers();

    // Send discovery announcement to find other active tabs/nodes
    this.broadcastBeacon();

    // Periodic heartbeat: clean expired packets, check peer timeouts, retry queued packets
    setInterval(() => {
      this.housekeeping();
    }, 5000);
  }

  private initDefaultPeers() {
    const basePeers: PeerNode[] = [
      {
        id: 'SHADOW-NODE-SDRF-01',
        name: 'SDRF Rapid Response Staging',
        status: 'CONNECTED',
        connectionType: 'BROADCAST_CHANNEL',
        rssi: -48,
        batteryLevel: 88,
        lastSeen: Date.now(),
        messagesForwarded: 24,
        directHop: true,
        hopsAway: 1,
        coords: { lat: 28.6145, lng: 77.2105 },
        safetyStatus: 'SAFE',
        capabilities: ['RELAY', 'STORE_FORWARD', 'GATEWAY', 'SATELLITE_UPLINK']
      },
      {
        id: 'SHADOW-NODE-MED-04',
        name: 'Dr. Anita Roy (Field Volunteer)',
        status: 'CONNECTED',
        connectionType: 'WEBRTC',
        rssi: -62,
        batteryLevel: 64,
        lastSeen: Date.now() - 30000,
        messagesForwarded: 11,
        directHop: true,
        hopsAway: 1,
        coords: { lat: 28.6255, lng: 77.2185 },
        safetyStatus: 'SAFE',
        capabilities: ['RELAY', 'STORE_FORWARD']
      },
      {
        id: 'SHADOW-NODE-7E1A',
        name: 'Arjun Mehta (Survivor)',
        status: 'AVAILABLE',
        connectionType: 'BLE_SIM',
        rssi: -79,
        batteryLevel: 18,
        lastSeen: Date.now() - 120000,
        messagesForwarded: 3,
        directHop: false,
        hopsAway: 2,
        coords: { lat: 28.6185, lng: 77.2280 },
        safetyStatus: 'STRANDED',
        capabilities: ['STORE_FORWARD']
      },
      {
        id: 'SHADOW-NODE-9901',
        name: 'Community Center Bridge Node',
        status: 'CONNECTED',
        connectionType: 'WIFI_DIRECT_SIM',
        rssi: -55,
        batteryLevel: 94,
        lastSeen: Date.now() - 10000,
        messagesForwarded: 52,
        directHop: true,
        hopsAway: 1,
        coords: { lat: 28.6090, lng: 77.2020 },
        safetyStatus: 'SAFE',
        capabilities: ['RELAY', 'STORE_FORWARD', 'GATEWAY']
      }
    ];

    basePeers.forEach(peer => this.peers.set(peer.id, peer));
    this.notifyPeers();
  }

  /**
   * Broadcasts a discovery beacon so other nodes in range register us
   */
  public broadcastBeacon() {
    const beacon: MeshPacket = {
      id: `beacon-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: 'PEER_DISCOVERY',
      sourceId: this.localNodeId,
      sourceName: this.localNodeName,
      targetId: '*',
      timestamp: Date.now(),
      expiresAt: Date.now() + 30000,
      hopCount: 1,
      maxHops: 3,
      relayPath: [this.localNodeId],
      deliveryStatus: 'SENT',
      encrypted: false,
      payload: {
        capabilities: ['RELAY', 'STORE_FORWARD'],
        batteryLevel: 95
      }
    };
    this.transmitPacket(beacon, false);
  }

  /**
   * Primary entry point for sending a packet into the mesh
   */
  public sendPacket(
    type: MeshPacket['type'], 
    payload: any, 
    targetId: string = '*', 
    encrypted: boolean = true,
    maxHops: number = 5
  ): MeshPacket {
    const packetId = `pkt-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const packet: MeshPacket = {
      id: packetId,
      type,
      sourceId: this.localNodeId,
      sourceName: this.localNodeName,
      targetId,
      timestamp: Date.now(),
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours TTL
      hopCount: 1,
      maxHops,
      relayPath: [this.localNodeId],
      deliveryStatus: 'SENT',
      encrypted,
      payload
    };

    // Mark as seen locally so we don't re-process our own packet
    this.seenPacketIds.add(packetId);

    // Transmit over real transport channels
    this.transmitPacket(packet, true);

    // If destination is not broadcast and not currently direct-connected, add to store-and-forward queue
    if (targetId !== '*' && !this.isPeerDirectlyConnected(targetId)) {
      packet.deliveryStatus = 'QUEUED';
      this.enqueuePacket(packet);
      this.logActivity({
        id: `act-${Date.now()}`,
        type: 'MESSAGE_RELAYED',
        title: 'Packet Queued in Store-and-Forward Cache',
        description: `Target ${targetId} is out of direct range. Packet cached for opportunistic relay.`,
        timestamp: Date.now(),
        severity: 'INFO'
      });
    }

    return packet;
  }

  /**
   * Transmits packet to local transports: BroadcastChannel (cross-tab) & WebRTC peers
   */
  private transmitPacket(packet: MeshPacket, notifyLocal: boolean = true) {
    // 1. Send to cross-tab BroadcastChannel
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage(packet);
      } catch (e) {
        console.warn('Failed to post to BroadcastChannel', e);
      }
    }

    // 2. Notify local application listeners if requested
    if (notifyLocal) {
      this.notifyPacket(packet);
    }
  }

  /**
   * Ingests a raw packet received from any physical or simulated transport
   */
  public handleIncomingRawPacket(packet: MeshPacket) {
    if (!packet || !packet.id) return;

    // 1. Loop Prevention: Have we already processed this packet?
    if (this.seenPacketIds.has(packet.id)) {
      return; // Drop duplicate silently
    }
    this.seenPacketIds.add(packet.id);

    // 2. Check Expiration (TTL)
    if (Date.now() > packet.expiresAt) {
      console.log(`Packet ${packet.id} expired. Dropping.`);
      return;
    }

    // 3. Register or update the peer who originated or relayed this
    if (packet.sourceId !== this.localNodeId) {
      this.updatePeerFromPacket(packet);
    }

    // 4. Handle Discovery Beacons
    if (packet.type === 'PEER_DISCOVERY') {
      if (packet.sourceId !== this.localNodeId) {
        // Reply with our presence beacon
        const replyPacket: MeshPacket = {
          id: `beacon-ack-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          type: 'ACK',
          sourceId: this.localNodeId,
          sourceName: this.localNodeName,
          targetId: packet.sourceId,
          timestamp: Date.now(),
          expiresAt: Date.now() + 20000,
          hopCount: 1,
          maxHops: 2,
          relayPath: [this.localNodeId],
          deliveryStatus: 'DELIVERED',
          encrypted: false,
          payload: { ackTo: packet.id, role: 'PEER_NODE' }
        };
        if (this.broadcastChannel) this.broadcastChannel.postMessage(replyPacket);
      }
      return;
    }

    // 5. Is this packet destined for us or broadcast?
    const isForUs = packet.targetId === '*' || packet.targetId === this.localNodeId;

    if (isForUs) {
      // Deliver to local app
      packet.deliveryStatus = 'DELIVERED';
      this.notifyPacket(packet);

      // Log activity
      this.logActivity({
        id: `act-rx-${Date.now()}`,
        type: packet.type === 'SOS_ALERT' ? 'SOS_TRIGGERED' : 'MESSAGE_RELAYED',
        title: packet.type === 'SOS_ALERT' ? 'EMERGENCY SOS ALERT RECEIVED' : `Mesh Packet Received (${packet.type})`,
        description: `From ${packet.sourceName} (${packet.sourceId}) via ${packet.hopCount} hop(s): [${packet.relayPath.join(' → ')}]`,
        timestamp: Date.now(),
        severity: packet.type === 'SOS_ALERT' ? 'DANGER' : 'NETWORK',
        nodeId: packet.sourceId
      });
    }

    // 6. STORE-AND-FORWARD RELAY LOGIC
    // If packet has hops remaining and was not exclusively for us, relay it forward
    if (packet.hopCount < packet.maxHops && packet.sourceId !== this.localNodeId) {
      this.relayPacket(packet);
    }
  }

  /**
   * Relays a packet forward to adjacent mesh peers with loop prevention & hop increment
   */
  private relayPacket(packet: MeshPacket) {
    // Check if we are already in the relay path (loop prevention)
    if (packet.relayPath.includes(this.localNodeId)) {
      return;
    }

    // Clone packet for forwarding
    const relayedPacket: MeshPacket = {
      ...packet,
      hopCount: packet.hopCount + 1,
      relayPath: [...packet.relayPath, this.localNodeId],
      deliveryStatus: 'RELAYED'
    };

    // Forward to transports
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage(relayedPacket);
      } catch (e) {
        console.warn('BroadcastChannel relay error', e);
      }
    }

    this.logActivity({
      id: `act-relay-${Date.now()}`,
      type: 'MESSAGE_RELAYED',
      title: 'Packet Forwarded via Mesh Hop',
      description: `Relayed packet ${packet.id.substring(0, 8)} (${packet.type}). New hop count: ${relayedPacket.hopCount}/${relayedPacket.maxHops}.`,
      timestamp: Date.now(),
      severity: 'INFO'
    });
  }

  private updatePeerFromPacket(packet: MeshPacket) {
    const existing = this.peers.get(packet.sourceId);
    const updated: PeerNode = {
      id: packet.sourceId,
      name: packet.sourceName || `Node-${packet.sourceId.substring(packet.sourceId.length - 4)}`,
      status: 'CONNECTED',
      connectionType: existing?.connectionType || 'BROADCAST_CHANNEL',
      rssi: existing?.rssi || -52,
      batteryLevel: packet.payload?.batteryLevel || existing?.batteryLevel || 85,
      lastSeen: Date.now(),
      messagesForwarded: (existing?.messagesForwarded || 0) + 1,
      directHop: packet.hopCount === 1,
      hopsAway: packet.hopCount,
      capabilities: existing?.capabilities || ['RELAY', 'STORE_FORWARD']
    };

    this.peers.set(packet.sourceId, updated);
    this.notifyPeers();

    // Check if we have any queued store-and-forward packets for this newly available peer
    this.flushQueueForPeer(packet.sourceId);
  }

  private isPeerDirectlyConnected(peerId: string): boolean {
    const peer = this.peers.get(peerId);
    return peer ? peer.status === 'CONNECTED' : false;
  }

  private enqueuePacket(packet: MeshPacket) {
    this.packetQueue.push(packet);
    storageService.saveQueue(this.packetQueue);
  }

  private flushQueueForPeer(peerId: string) {
    const pending = this.packetQueue.filter(p => p.targetId === peerId || p.targetId === '*');
    if (pending.length === 0) return;

    pending.forEach(pkt => {
      pkt.deliveryStatus = 'SENT';
      this.transmitPacket(pkt, false);
    });

    this.packetQueue = this.packetQueue.filter(p => p.targetId !== peerId && p.targetId !== '*');
    storageService.saveQueue(this.packetQueue);

    this.logActivity({
      id: `act-flush-${Date.now()}`,
      type: 'MESSAGE_RELAYED',
      title: 'Store-and-Forward Queue Flushed',
      description: `Flushed ${pending.length} cached packets to newly reconnected peer ${peerId}.`,
      timestamp: Date.now(),
      severity: 'SAFE'
    });
  }

  private housekeeping() {
    const now = Date.now();
    // Age out inactive simulated peers
    let changed = false;
    this.peers.forEach((peer, id) => {
      if (now - peer.lastSeen > 90000 && peer.status === 'CONNECTED' && !peer.id.includes('SDRF')) {
        peer.status = 'AVAILABLE';
        changed = true;
      }
    });
    if (changed) this.notifyPeers();
  }

  // Listener management
  public onPacket(callback: PacketCallback) {
    this.packetListeners.add(callback);
    return () => this.packetListeners.delete(callback);
  }

  public onPeers(callback: PeerStatusCallback) {
    this.peerListeners.add(callback);
    callback(Array.from(this.peers.values()));
    return () => this.peerListeners.delete(callback);
  }

  public onActivity(callback: ActivityCallback) {
    this.activityListeners.add(callback);
    return () => this.activityListeners.delete(callback);
  }

  private notifyPacket(packet: MeshPacket) {
    this.packetListeners.forEach(cb => {
      try { cb(packet); } catch (e) { console.error(e); }
    });
  }

  private notifyPeers() {
    const peerList = Array.from(this.peers.values());
    this.peerListeners.forEach(cb => {
      try { cb(peerList); } catch (e) { console.error(e); }
    });
  }

  private logActivity(event: ActivityLogEvent) {
    const logs = [event, ...storageService.getActivityLogs()].slice(0, 50);
    storageService.saveActivityLogs(logs);
    this.activityListeners.forEach(cb => {
      try { cb(event); } catch (e) { console.error(e); }
    });
  }

  public getPeers(): PeerNode[] {
    return Array.from(this.peers.values());
  }

  public getQueuedCount(): number {
    return this.packetQueue.length;
  }

  public disconnectPeer(peerId: string) {
    const peer = this.peers.get(peerId);
    if (peer) {
      peer.status = 'DISCONNECTED';
      this.notifyPeers();
      this.logActivity({
        id: `act-disc-${Date.now()}`,
        type: 'PEER_DISCONNECTED',
        title: 'Peer Disconnected',
        description: `Link to ${peer.name} (${peer.id}) terminated.`,
        timestamp: Date.now(),
        severity: 'WARNING',
        nodeId: peer.id
      });
    }
  }

  public reconnectPeer(peerId: string) {
    const peer = this.peers.get(peerId);
    if (peer) {
      peer.status = 'CONNECTED';
      peer.lastSeen = Date.now();
      this.notifyPeers();
      this.flushQueueForPeer(peerId);
      this.logActivity({
        id: `act-reconn-${Date.now()}`,
        type: 'PEER_CONNECTED',
        title: 'Peer Reconnected',
        description: `Link to ${peer.name} (${peer.id}) re-established.`,
        timestamp: Date.now(),
        severity: 'SAFE',
        nodeId: peer.id
      });
    }
  }
}

export const meshEngine = new MeshEngine();
