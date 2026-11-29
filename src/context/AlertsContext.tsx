import React, { createContext, useContext, useState, useEffect } from 'react';
import { SOSAlert, SafeZonePoint, EmergencyPost, EmergencyCategory, TriagePriority, LocationCoords } from '../types';
import { storageService } from '../services/storageService';
import { meshEngine } from '../services/meshEngine';

interface AlertsContextType {
  sosAlerts: SOSAlert[];
  safeZones: SafeZonePoint[];
  posts: EmergencyPost[];
  myActiveSOS: SOSAlert | null;
  triggerSOS: (category: EmergencyCategory, message: string, location?: LocationCoords, priority?: TriagePriority) => Promise<SOSAlert>;
  resolveSOS: (sosId: string, notes?: string) => void;
  cancelSOS: (sosId: string) => void;
  addSafeZone: (zone: Omit<SafeZonePoint, 'id' | 'lastUpdated'>) => void;
  createPost: (post: Omit<EmergencyPost, 'id' | 'timestamp' | 'upvotes'>) => void;
  upvotePost: (postId: string) => void;
  verifyZone: (zoneId: string, verifiedBy: string) => void;
}

const AlertsContext = createContext<AlertsContextType | undefined>(undefined);

export const AlertsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sosAlerts, setSosAlerts] = useState<SOSAlert[]>(() => storageService.getSOSAlerts());
  const [safeZones, setSafeZones] = useState<SafeZonePoint[]>(() => storageService.getSafeZones());
  const [posts, setPosts] = useState<EmergencyPost[]>(() => storageService.getPosts());

  const profile = storageService.getProfile();
  const myActiveSOS = sosAlerts.find(
    (a) => a.creatorId === profile.id && (a.status === 'ACTIVE' || a.status === 'ASSIGNED')
  ) || null;

  useEffect(() => {
    // Listen for incoming SOS or Zone reports relayed through the mesh
    const unsub = meshEngine.onPacket((packet) => {
      if (packet.type === 'SOS_ALERT') {
        const incomingAlert: SOSAlert = packet.payload;
        setSosAlerts((prev) => {
          const exists = prev.some((a) => a.id === incomingAlert.id);
          if (exists) {
            return prev.map((a) => (a.id === incomingAlert.id ? { ...a, relayCount: a.relayCount + 1 } : a));
          }
          const updated = [incomingAlert, ...prev];
          storageService.saveSOSAlerts(updated);
          return updated;
        });
      } else if (packet.type === 'MAP_ZONE_REPORT') {
        const incomingZone: SafeZonePoint = packet.payload;
        setSafeZones((prev) => {
          if (prev.some((z) => z.id === incomingZone.id)) return prev;
          const updated = [incomingZone, ...prev];
          storageService.saveSafeZones(updated);
          return updated;
        });
      }
    });

    return () => {
      unsub();
    };
  }, []);

  const triggerSOS = async (
    category: EmergencyCategory,
    message: string,
    location?: LocationCoords,
    priority: TriagePriority = 'CRITICAL'
  ): Promise<SOSAlert> => {
    const prof = storageService.getProfile();
    const sosId = `SOS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAlert: SOSAlert = {
      id: sosId,
      creatorId: prof.id,
      creatorName: prof.displayName,
      category,
      priority,
      location,
      message,
      timestamp: Date.now(),
      status: 'ACTIVE',
      relayCount: 1,
      verified: false,
      batteryStatus: 85
    };

    // Broadcast across mesh with high priority and maximum hops (7 hops)
    meshEngine.sendPacket('SOS_ALERT', newAlert, '*', false, 7);

    setSosAlerts((prev) => {
      const updated = [newAlert, ...prev];
      storageService.saveSOSAlerts(updated);
      return updated;
    });

    return newAlert;
  };

  const resolveSOS = (sosId: string, notes?: string) => {
    setSosAlerts((prev) => {
      const updated = prev.map((a) =>
        a.id === sosId
          ? {
              ...a,
              status: 'RESOLVED' as const,
              responderNotes: notes || 'Resolved by rescue team.'
            }
          : a
      );
      storageService.saveSOSAlerts(updated);
      return updated;
    });

    // Broadcast resolution beacon
    meshEngine.sendPacket('STATUS_BEACON', { sosId, status: 'RESOLVED' }, '*');
  };

  const cancelSOS = (sosId: string) => {
    setSosAlerts((prev) => {
      const updated = prev.map((a) =>
        a.id === sosId ? { ...a, status: 'CANCELLED' as const } : a
      );
      storageService.saveSOSAlerts(updated);
      return updated;
    });
  };

  const addSafeZone = (zoneData: Omit<SafeZonePoint, 'id' | 'lastUpdated'>) => {
    const newZone: SafeZonePoint = {
      ...zoneData,
      id: `zone-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      lastUpdated: Date.now()
    };

    setSafeZones((prev) => {
      const updated = [newZone, ...prev];
      storageService.saveSafeZones(updated);
      return updated;
    });

    // Mesh broadcast
    meshEngine.sendPacket('MAP_ZONE_REPORT', newZone, '*');
  };

  const verifyZone = (zoneId: string, verifiedBy: string) => {
    setSafeZones((prev) => {
      const updated = prev.map((z) =>
        z.id === zoneId ? { ...z, verified: true, verifiedBy, lastUpdated: Date.now() } : z
      );
      storageService.saveSafeZones(updated);
      return updated;
    });
  };

  const createPost = (postData: Omit<EmergencyPost, 'id' | 'timestamp' | 'upvotes'>) => {
    const newPost: EmergencyPost = {
      ...postData,
      id: `post-${Date.now()}`,
      timestamp: Date.now(),
      upvotes: 1
    };

    setPosts((prev) => {
      const updated = [newPost, ...prev];
      storageService.savePosts(updated);
      return updated;
    });
  };

  const upvotePost = (postId: string) => {
    setPosts((prev) => {
      const updated = prev.map((p) =>
        p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p
      );
      storageService.savePosts(updated);
      return updated;
    });
  };

  return (
    <AlertsContext.Provider
      value={{
        sosAlerts,
        safeZones,
        posts,
        myActiveSOS,
        triggerSOS,
        resolveSOS,
        cancelSOS,
        addSafeZone,
        createPost,
        upvotePost,
        verifyZone
      }}
    >
      {children}
    </AlertsContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertsContext);
  if (!context) throw new Error('useAlerts must be used within an AlertsProvider');
  return context;
};
