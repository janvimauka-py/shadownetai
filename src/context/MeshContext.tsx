import React, { createContext, useContext, useState, useEffect } from 'react';
import { PeerNode, MeshPacket, ActivityLogEvent, ChatMessage } from '../types';
import { meshEngine } from '../services/meshEngine';
import { storageService } from '../services/storageService';
import { CryptoEngine } from '../services/cryptoService';

interface MeshContextType {
  peers: PeerNode[];
  activityLogs: ActivityLogEvent[];
  messages: ChatMessage[];
  queuedPacketsCount: number;
  isOnline: boolean;
  networkHealth: 'EXCELLENT' | 'DEGRADED' | 'ISOLATED';
  sendMessage: (text: string, recipientId?: string, isEmergencyAlert?: boolean) => Promise<ChatMessage>;
  sendRawPacket: (type: MeshPacket['type'], payload: any, targetId?: string) => MeshPacket;
  disconnectPeer: (peerId: string) => void;
  reconnectPeer: (peerId: string) => void;
  broadcastDiscovery: () => void;
}

const MeshContext = createContext<MeshContextType | undefined>(undefined);

export const MeshProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [peers, setPeers] = useState<PeerNode[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEvent[]>(() => storageService.getActivityLogs());
  const [messages, setMessages] = useState<ChatMessage[]>(() => storageService.getMessages());
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : false);

  useEffect(() => {
    CryptoEngine.initKeys();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Subscribe to mesh events
    const unsubPeers = meshEngine.onPeers((updatedPeers) => {
      setPeers([...updatedPeers]);
    });

    const unsubActivity = meshEngine.onActivity((event) => {
      setActivityLogs((prev) => [event, ...prev.slice(0, 49)]);
    });

    const unsubPackets = meshEngine.onPacket((packet) => {
      if (packet.type === 'CHAT') {
        const incomingMsg: ChatMessage = {
          id: packet.id,
          conversationId: packet.targetId === '*' ? 'emergency-broadcast' : packet.sourceId,
          senderId: packet.sourceId,
          senderName: packet.sourceName,
          recipientId: packet.targetId,
          text: packet.payload?.text || '',
          timestamp: packet.timestamp,
          status: 'DELIVERED',
          hopCount: packet.hopCount,
          relayPath: packet.relayPath,
          isEmergencyAlert: packet.payload?.isEmergencyAlert,
          encrypted: packet.encrypted
        };

        setMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => m.id === incomingMsg.id)) return prev;
          const next = [...prev, incomingMsg];
          storageService.saveMessages(next);
          return next;
        });
      }
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubPeers();
      unsubActivity();
      unsubPackets();
    };
  }, []);

  const sendMessage = async (
    text: string, 
    recipientId: string = '*', 
    isEmergencyAlert: boolean = false
  ): Promise<ChatMessage> => {
    const profile = storageService.getProfile();
    const packet = meshEngine.sendPacket('CHAT', {
      text,
      isEmergencyAlert
    }, recipientId, true);

    const newMsg: ChatMessage = {
      id: packet.id,
      conversationId: recipientId === '*' ? 'emergency-broadcast' : recipientId,
      senderId: profile.id,
      senderName: profile.displayName,
      recipientId,
      text,
      timestamp: Date.now(),
      status: packet.deliveryStatus,
      hopCount: 1,
      relayPath: [profile.id],
      isEmergencyAlert,
      encrypted: true
    };

    setMessages((prev) => {
      const next = [...prev, newMsg];
      storageService.saveMessages(next);
      return next;
    });

    return newMsg;
  };

  const sendRawPacket = (type: MeshPacket['type'], payload: any, targetId: string = '*') => {
    return meshEngine.sendPacket(type, payload, targetId);
  };

  const disconnectPeer = (peerId: string) => {
    meshEngine.disconnectPeer(peerId);
  };

  const reconnectPeer = (peerId: string) => {
    meshEngine.reconnectPeer(peerId);
  };

  const broadcastDiscovery = () => {
    meshEngine.broadcastBeacon();
  };

  // Determine network health dynamically
  const connectedCount = peers.filter((p) => p.status === 'CONNECTED').length;
  const networkHealth: 'EXCELLENT' | 'DEGRADED' | 'ISOLATED' =
    connectedCount >= 3 ? 'EXCELLENT' : connectedCount > 0 ? 'DEGRADED' : 'ISOLATED';

  return (
    <MeshContext.Provider
      value={{
        peers,
        activityLogs,
        messages,
        queuedPacketsCount: meshEngine.getQueuedCount(),
        isOnline,
        networkHealth,
        sendMessage,
        sendRawPacket,
        disconnectPeer,
        reconnectPeer,
        broadcastDiscovery
      }}
    >
      {children}
    </MeshContext.Provider>
  );
};

export const useMesh = () => {
  const context = useContext(MeshContext);
  if (!context) throw new Error('useMesh must be used within a MeshProvider');
  return context;
};
