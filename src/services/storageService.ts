import { 
  UserProfile, 
  ChatMessage, 
  MeshPacket, 
  SOSAlert, 
  SafeZonePoint, 
  EmergencyPost, 
  OfflineMapRegion, 
  ActivityLogEvent,
  PeerNode
} from '../types';

const STORAGE_KEYS = {
  PROFILE: 'shadow_user_profile',
  MESSAGES: 'shadow_messages',
  PACKET_QUEUE: 'shadow_packet_queue',
  SOS_ALERTS: 'shadow_sos_alerts',
  SAFE_ZONES: 'shadow_safe_zones',
  POSTS: 'shadow_emergency_posts',
  MAP_REGIONS: 'shadow_map_regions',
  ACTIVITY_LOG: 'shadow_activity_log',
  PEERS: 'shadow_known_peers',
  GEMINI_KEY: 'shadow_gemini_api_key',
  MAPS_KEY: 'shadow_google_maps_key',
  SETTINGS: 'shadow_system_settings'
};

// Default Initial Seed Data for Real World Emergency Scenarios
export const INITIAL_SAFE_ZONES: SafeZonePoint[] = [
  {
    id: 'sz-1',
    name: 'District Central Hospital & Trauma Ward',
    type: 'HOSPITAL',
    category: 'SAFE',
    coords: { lat: 28.6139, lng: 77.2090, address: 'Sector 4, Central Medical Enclave' },
    description: 'Active emergency medical ward, emergency generator running, triage center operational.',
    facilities: ['Emergency Room', 'Clean Water', 'Blood Bank', 'Satellite Phone Link'],
    capacity: { current: 140, max: 200 },
    verified: true,
    verifiedBy: 'State Disaster Management Authority (SDMA)',
    lastUpdated: Date.now() - 15 * 60 * 1000,
    source: 'OFFICIAL'
  },
  {
    id: 'sz-2',
    name: 'St. Xavier Community Shelter & Relief Camp',
    type: 'SHELTER',
    category: 'SAFE',
    coords: { lat: 28.6250, lng: 77.2180, address: 'High Grounds, Ridge Road' },
    description: 'Designated elevated flood shelter. Clean drinking water, dry rations, emergency power generator.',
    facilities: ['Sleeping Cots', 'Rations for 400', 'Medical First Aid', 'Radio Broadcast'],
    capacity: { current: 280, max: 500 },
    verified: true,
    verifiedBy: 'National Red Cross Incident Team',
    lastUpdated: Date.now() - 40 * 60 * 1000,
    source: 'OFFICIAL'
  },
  {
    id: 'sz-3',
    name: 'Metropolitan Fire & Rescue Station #12',
    type: 'FIRE_STATION',
    category: 'SAFE',
    coords: { lat: 28.6010, lng: 77.2150, address: 'South Avenue Junction' },
    description: 'Search & rescue staging depot, motorized inflatable boats, heavy cutting gear.',
    facilities: ['Rescue Boats', 'Heavy Cutting Equipment', 'Emergency Fuel Tank'],
    capacity: { current: 15, max: 50 },
    verified: true,
    verifiedBy: 'Chief Fire Marshall Office',
    lastUpdated: Date.now() - 120 * 60 * 1000,
    source: 'OFFICIAL'
  },
  {
    id: 'sz-4',
    name: 'Bridge Collapse & Structural Rupture',
    type: 'SAFE_HIGH_GROUND',
    category: 'DANGER',
    coords: { lat: 28.6180, lng: 77.2300, address: 'Yamuna Bypass Overpass' },
    description: 'Severe structural fracture due to flash flooding. Roadway completely impassable. High live wire hazard.',
    facilities: ['Hazard Area', 'DO NOT ENTER'],
    verified: true,
    verifiedBy: 'Civil Defense Engineer Corps',
    lastUpdated: Date.now() - 25 * 60 * 1000,
    source: 'OFFICIAL'
  },
  {
    id: 'sz-5',
    name: 'Submerged Underpass & Rising Water',
    type: 'SAFE_HIGH_GROUND',
    category: 'DANGER',
    coords: { lat: 28.6080, lng: 77.1950, address: 'Ring Road Sub-Tunnel 3' },
    description: 'Over 2.4 meters standing flood water. Abandoned vehicles blocking access. Electrocution risk.',
    facilities: ['Water Hazard', 'Vehicles Submerged'],
    verified: true,
    verifiedBy: 'Traffic Police Control',
    lastUpdated: Date.now() - 10 * 60 * 1000,
    source: 'OFFICIAL'
  },
  {
    id: 'sz-6',
    name: 'Reported Gas Leak / Industrial Odor',
    type: 'WATER_FOOD',
    category: 'WARNING',
    coords: { lat: 28.6320, lng: 77.2050, address: 'Industrial Depot Block B' },
    description: 'Strong chemical smell reported by citizens. Awaiting hazmat assessment team. Exercise extreme caution.',
    facilities: ['Unverified Hazard', 'Use N95 Masks'],
    verified: false,
    lastUpdated: Date.now() - 50 * 60 * 1000,
    source: 'COMMUNITY'
  }
];

export const INITIAL_POSTS: EmergencyPost[] = [
  {
    id: 'post-1',
    authorId: 'SHADOW-NODE-OFFICIAL',
    authorName: 'SDMA Relief Command',
    title: 'OFFICIAL ADVISORY: Power Grid Offline in Sectors 1-6',
    content: 'Substation #4 has tripped due to storm damage. Backup communication towers are operating on 4-hour battery reserves. Citizens are advised to conserve mobile battery and utilize peer-to-peer mesh relays.',
    category: 'EVACUATION',
    severity: 'CRITICAL',
    timestamp: Date.now() - 35 * 60 * 1000,
    upvotes: 42,
    verified: true,
    isOfficial: true
  },
  {
    id: 'post-2',
    authorId: 'SHADOW-NODE-MED01',
    authorName: 'Dr. Anita Roy (Field Volunteer)',
    title: 'Clean Drinking Water Distribution at St. Xavier Camp',
    content: 'Water purification tanker has arrived at Gate 2. Families can collect up to 10 liters. Please bring your own clean containers.',
    category: 'SUPPLIES',
    severity: 'INFO',
    timestamp: Date.now() - 75 * 60 * 1000,
    upvotes: 28,
    verified: true,
    isOfficial: false
  },
  {
    id: 'post-3',
    authorId: 'SHADOW-NODE-9901',
    authorName: 'Rohan Sharma (Resident)',
    title: 'Looking for Elderly Couple last seen near Substation',
    content: 'Searching for Mr. & Mrs. K.L. Verma, age 74 & 71. Mrs. Verma requires daily insulin. If spotted, please alert medical volunteer node.',
    category: 'MISSING',
    severity: 'WARNING',
    timestamp: Date.now() - 90 * 60 * 1000,
    upvotes: 35,
    verified: false,
    isOfficial: false
  }
];

export const INITIAL_MAP_REGIONS: OfflineMapRegion[] = [
  {
    id: 'reg-delhi-central',
    name: 'Metropolitan Central & Flood Plains',
    sizeMb: 42.5,
    bounds: [[28.50, 77.10], [28.75, 77.35]],
    status: 'DOWNLOADED',
    lastUpdated: Date.now() - 86400000 * 2,
    poiCount: 148
  },
  {
    id: 'reg-north-highlands',
    name: 'North Ridge & Elevated Evacuation Zone',
    sizeMb: 28.3,
    bounds: [[28.65, 77.05], [28.85, 77.28]],
    status: 'DOWNLOADED',
    lastUpdated: Date.now() - 86400000 * 3,
    poiCount: 89
  },
  {
    id: 'reg-south-corridor',
    name: 'South Industrial & River Basin',
    sizeMb: 61.2,
    bounds: [[28.38, 77.15], [28.58, 77.40]],
    status: 'NOT_DOWNLOADED',
    lastUpdated: Date.now() - 86400000 * 7,
    poiCount: 215
  }
];

export const storageService = {
  getProfile(): UserProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('LocalStorage error reading profile', e);
    }

    // Default guest profile
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const defaultProfile: UserProfile = {
      id: `SHADOW-NODE-${randomHex}`,
      displayName: `Survivor-${randomHex}`,
      isGuest: true,
      emergencyContact: {
        name: 'Emergency Next-of-Kin',
        relationship: 'Family',
        phone: '+91 98765 43210'
      },
      emergencyInfo: {
        bloodGroup: 'O+',
        allergies: 'None recorded',
        medicalNotes: 'No chronic condition noted'
      },
      privacySettings: {
        shareLocation: true,
        shareMedicalWithPeers: false,
        shareContactsWithResponders: true,
        allowRelayForwarding: true,
        broadcastStatus: 'ALL'
      },
      safetyStatus: 'SAFE',
      lastStatusUpdate: Date.now(),
      language: 'English',
      role: 'CITIZEN'
    };
    this.saveProfile(defaultProfile);
    return defaultProfile;
  },

  saveProfile(profile: UserProfile): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.error('Failed to save profile', e);
    }
  },

  getMessages(): ChatMessage[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Error reading messages', e);
    }
    // Return initial seed emergency announcements
    return [
      {
        id: 'msg-seed-1',
        conversationId: 'emergency-broadcast',
        senderId: 'SHADOW-NODE-NETCOM',
        senderName: 'Network Mesh Beacon',
        recipientId: '*',
        text: 'Shadow Network mesh layer active. All peer nodes are relaying emergency packets. End-to-end encryption active.',
        timestamp: Date.now() - 45 * 60 * 1000,
        status: 'DELIVERED',
        hopCount: 1,
        relayPath: ['SHADOW-NODE-NETCOM', 'SHADOW-NODE-ROUTER'],
        encrypted: true
      },
      {
        id: 'msg-seed-2',
        conversationId: 'emergency-broadcast',
        senderId: 'SHADOW-NODE-RESCUE-4',
        senderName: 'SDRF Rapid Team 4',
        recipientId: '*',
        text: 'Boat team patrolling Yamuna East banks. If trapped on rooftops, signal with flashlight or bright fabric.',
        timestamp: Date.now() - 20 * 60 * 1000,
        status: 'DELIVERED',
        hopCount: 2,
        relayPath: ['SHADOW-NODE-RESCUE-4', 'SHADOW-NODE-RELAY-9', 'LOCAL'],
        encrypted: true
      }
    ];
  },

  saveMessages(messages: ChatMessage[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    } catch (e) {
      console.error('Error saving messages', e);
    }
  },

  getQueue(): MeshPacket[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PACKET_QUEUE);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(e);
    }
    return [];
  },

  saveQueue(queue: MeshPacket[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PACKET_QUEUE, JSON.stringify(queue));
    } catch (e) {
      console.error(e);
    }
  },

  getSOSAlerts(): SOSAlert[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SOS_ALERTS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(e);
    }
    return [
      {
        id: 'SOS-2026-8910',
        creatorId: 'SHADOW-NODE-7E1A',
        creatorName: 'Arjun Mehta',
        category: 'TRAPPED',
        priority: 'CRITICAL',
        location: { lat: 28.6185, lng: 77.2280, address: 'Near Yamuna Flood Wall, House 42' },
        message: 'Water level reached second floor balcony. 4 people including child trapped on roof. Need boat evacuation urgently.',
        timestamp: Date.now() - 18 * 60 * 1000,
        status: 'ASSIGNED',
        assignedTo: 'SDRF Boat Unit #3',
        responderNotes: 'Rescue boat dispatched from Station 12. ETA 12 mins.',
        relayCount: 3,
        verified: true,
        batteryStatus: 18
      },
      {
        id: 'SOS-2026-8911',
        creatorId: 'SHADOW-NODE-3C4F',
        creatorName: 'Priya N.',
        category: 'MEDICAL',
        priority: 'CRITICAL',
        location: { lat: 28.6045, lng: 77.2110, address: 'Community Hall Basement' },
        message: 'Elderly diabetic patient unresponsive. Low blood sugar crisis. No glucose available in shelter.',
        timestamp: Date.now() - 42 * 60 * 1000,
        status: 'ACTIVE',
        relayCount: 4,
        verified: true,
        batteryStatus: 34
      }
    ];
  },

  saveSOSAlerts(alerts: SOSAlert[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SOS_ALERTS, JSON.stringify(alerts));
    } catch (e) {
      console.error(e);
    }
  },

  getSafeZones(): SafeZonePoint[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAFE_ZONES);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_SAFE_ZONES;
  },

  saveSafeZones(zones: SafeZonePoint[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SAFE_ZONES, JSON.stringify(zones));
    } catch (e) {
      console.error(e);
    }
  },

  getPosts(): EmergencyPost[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.POSTS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_POSTS;
  },

  savePosts(posts: EmergencyPost[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    } catch (e) {
      console.error(e);
    }
  },

  getMapRegions(): OfflineMapRegion[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MAP_REGIONS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(e);
    }
    return INITIAL_MAP_REGIONS;
  },

  saveMapRegions(regions: OfflineMapRegion[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MAP_REGIONS, JSON.stringify(regions));
    } catch (e) {
      console.error(e);
    }
  },

  getActivityLogs(): ActivityLogEvent[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOG);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn(e);
    }
    return [
      {
        id: 'act-1',
        type: 'PEER_CONNECTED',
        title: 'New Mesh Peer Discovered',
        description: 'Node SHADOW-NODE-9F2B established peer link via WebRTC channel.',
        timestamp: Date.now() - 4 * 60 * 1000,
        severity: 'NETWORK',
        nodeId: 'SHADOW-NODE-9F2B'
      },
      {
        id: 'act-2',
        type: 'MESSAGE_RELAYED',
        title: 'Emergency Packet Forwarded',
        description: 'Forwarded encrypted health broadcast packet to 3 adjacent nodes.',
        timestamp: Date.now() - 11 * 60 * 1000,
        severity: 'INFO'
      },
      {
        id: 'act-3',
        type: 'SOS_TRIGGERED',
        title: 'Critical SOS Broadcast Received',
        description: 'SOS-2026-8910 (Trapped, Priority 1) received and indexed for responder dispatch.',
        timestamp: Date.now() - 18 * 60 * 1000,
        severity: 'DANGER'
      }
    ];
  },

  saveActivityLogs(logs: ActivityLogEvent[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOG, JSON.stringify(logs));
    } catch (e) {
      console.error(e);
    }
  },

  getGeminiApiKey(): string {
    return (
      localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) ||
      import.meta.env.VITE_GROK_API_KEY ||
      import.meta.env.VITE_GEMINI_API_KEY ||
      import.meta.env.VITE_AI_API_KEY ||
      'grok_c0e39706efaaead91f751f6f88e44e0e_2c46dff22f446335f2fec0f9131f1367cbbb4f714f0b8e65e4ffc14624218531'
    );
  },

  saveGeminiApiKey(key: string): void {
    localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, key);
  },

  getGoogleMapsKey(): string {
    return localStorage.getItem(STORAGE_KEYS.MAPS_KEY) || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  },

  saveGoogleMapsKey(key: string): void {
    localStorage.setItem(STORAGE_KEYS.MAPS_KEY, key);
  },

  clearAllData(): void {
    localStorage.clear();
  }
};
