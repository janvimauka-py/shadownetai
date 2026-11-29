export type SafetyStatusType = 
  | 'SAFE' 
  | 'NEED_HELP' 
  | 'NEED_MEDICAL' 
  | 'STRANDED' 
  | 'LOOKING_FOR_SOMEONE';

export type EmergencyCategory = 
  | 'GENERAL'
  | 'MEDICAL'
  | 'TRAPPED'
  | 'EVACUATION'
  | 'MISSING_PERSON'
  | 'OTHER';

export type TriagePriority = 'CRITICAL' | 'URGENT' | 'MONITOR' | 'RESOLVED';

export interface LocationCoords {
  lat: number;
  lng: number;
  accuracy?: number;
  altitude?: number | null;
  timestamp?: number;
  address?: string;
}

export interface UserProfile {
  id: string; // Anonymous device/node ID e.g., SHADOW-NODE-8A2F
  displayName: string;
  isGuest: boolean;
  avatarSeed?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  emergencyInfo?: {
    bloodGroup?: string;
    allergies?: string;
    medicalNotes?: string;
    specialNeeds?: string;
  };
  privacySettings: {
    shareLocation: boolean;
    shareMedicalWithPeers: boolean;
    shareContactsWithResponders: boolean;
    allowRelayForwarding: boolean;
    broadcastStatus: 'ALL' | 'CONTACTS_ONLY' | 'MUTED';
  };
  safetyStatus: SafetyStatusType;
  lastStatusUpdate: number;
  language: string;
  role: 'CITIZEN' | 'VOLUNTEER' | 'RESPONDER_PARAMEDIC' | 'RESPONDER_SEARCH_RESCUE' | 'DISPATCHER';
}

export interface PeerNode {
  id: string; // e.g. "SHADOW-NODE-3B91"
  name: string;
  status: 'CONNECTED' | 'AVAILABLE' | 'RELAY_ONLY' | 'DISCONNECTED';
  connectionType: 'WEBRTC' | 'BROADCAST_CHANNEL' | 'BLE_SIM' | 'WIFI_DIRECT_SIM';
  rssi: number; // Signal strength -30 to -95 dBm
  batteryLevel: number; // 0-100%
  lastSeen: number;
  messagesForwarded: number;
  directHop: boolean;
  hopsAway: number;
  coords?: LocationCoords;
  safetyStatus?: SafetyStatusType;
  capabilities: ('RELAY' | 'STORE_FORWARD' | 'GATEWAY' | 'SATELLITE_UPLINK')[];
}

export type DeliveryStatus = 'QUEUED' | 'SENT' | 'RELAYED' | 'DELIVERED' | 'EXPIRED' | 'FAILED';

export interface MeshPacket {
  id: string; // Unique UUID
  type: 'CHAT' | 'SOS_ALERT' | 'STATUS_BEACON' | 'ACK' | 'PEER_DISCOVERY' | 'MAP_ZONE_REPORT';
  sourceId: string;
  sourceName: string;
  targetId: string; // Specific Node ID or "*" for broadcast
  timestamp: number;
  expiresAt: number; // TTL
  hopCount: number;
  maxHops: number;
  relayPath: string[]; // List of Node IDs that forwarded this packet
  deliveryStatus: DeliveryStatus;
  encrypted: boolean;
  signature?: string;
  payload: any;
}

export interface ChatMessage {
  id: string;
  conversationId: string; // Channel name (e.g. "emergency-broadcast", "medical-triage") or peer node ID
  senderId: string;
  senderName: string;
  recipientId: string; // "*" for broadcast
  text: string;
  timestamp: number;
  status: DeliveryStatus;
  hopCount: number;
  relayPath: string[];
  isEmergencyAlert?: boolean;
  encrypted: boolean;
}

export interface SOSAlert {
  id: string; // e.g. "SOS-2026-9F12"
  creatorId: string;
  creatorName: string;
  category: EmergencyCategory;
  priority: TriagePriority;
  location?: LocationCoords;
  message: string;
  timestamp: number;
  status: 'ACTIVE' | 'ASSIGNED' | 'RESOLVED' | 'CANCELLED';
  assignedTo?: string; // Responder name
  responderNotes?: string;
  relayCount: number;
  verified: boolean;
  batteryStatus?: number;
}

export interface SafeZonePoint {
  id: string;
  name: string;
  type: 'SHELTER' | 'HOSPITAL' | 'POLICE' | 'FIRE_STATION' | 'WATER_FOOD' | 'SAFE_HIGH_GROUND';
  category: 'SAFE' | 'DANGER' | 'WARNING';
  coords: LocationCoords;
  description: string;
  facilities: string[];
  capacity?: { current: number; max: number };
  verified: boolean;
  verifiedBy?: string;
  lastUpdated: number;
  source: 'OFFICIAL' | 'COMMUNITY' | 'MESH_BEACON';
}

export interface EmergencyPost {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  category: 'SHELTER' | 'EVACUATION' | 'ROAD_BLOCKAGE' | 'SUPPLIES' | 'MISSING' | 'RESCUE_UPDATE';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  coords?: LocationCoords;
  timestamp: number;
  upvotes: number;
  verified: boolean;
  isOfficial: boolean;
}

export interface OfflineMapRegion {
  id: string;
  name: string;
  sizeMb: number;
  bounds: [[number, number], [number, number]];
  status: 'DOWNLOADED' | 'NOT_DOWNLOADED' | 'DOWNLOADING';
  downloadProgress?: number;
  lastUpdated: number;
  poiCount: number;
}

export interface ActivityLogEvent {
  id: string;
  type: 'PEER_CONNECTED' | 'PEER_DISCONNECTED' | 'MESSAGE_RELAYED' | 'SOS_TRIGGERED' | 'SOS_RESOLVED' | 'ZONE_REPORT' | 'STATUS_CHANGED';
  title: string;
  description: string;
  timestamp: number;
  severity: 'SAFE' | 'DANGER' | 'WARNING' | 'NETWORK' | 'INFO';
  nodeId?: string;
}
