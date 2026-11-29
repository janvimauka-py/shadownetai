# SHADOW NETWORK
### *"When the Network Falls, Humanity Connects."*

An advanced B.Tech Capstone Project and next-generation decentralized emergency communication platform designed to solve critical communication failure during natural disasters, structural collapses, power grid outages, and remote field emergencies where cellular networks and the global internet become unavailable.

---

## 1. Executive Summary

During natural disasters (hurricanes, floods, earthquakes) and catastrophic grid outages, conventional communications infrastructure is the first point of failure. Towers lose power, fiber backbones sever, and cellular channels saturate.

**SHADOW NETWORK** addresses this vulnerability by deploying an autonomous, ad-hoc, peer-to-peer mesh networking architecture directly within modern browser clients and companion hardware radios. Nearby devices discover one another, form dynamic communication links, exchange end-to-end encrypted emergency messages, share real-time safety status beacons, and forward multi-hop distress packets across physical obstruction zones without relying on central servers or internet access.

---

## 2. Core Architectural Pillars

```
+-----------------------------------------------------------------------------------+
|                                 SHADOW NETWORK                                    |
|                       Decentralized Emergency Platform                            |
+-----------------------------------------------------------------------------------+
        |                                 |                                 |
        v                                 v                                 v
+-----------------------+     +-----------------------+     +-----------------------+
|  TRANSPORT & MESH     |     |   EMERGENCY TRIAGE    |     |  OFFLINE INTELLIGENCE |
|  - WebRTC DataChannel |     |  - High-Priority SOS  |     |  - Offline Vector Map |
|  - Store-and-Forward  |     |  - Verified Shelters  |     |  - Shadow AI (Gemini) |
|  - Seen Cache / TTL   |     |  - Rescue Dispatch    |     |  - Local Rule Engine  |
|  - Android BLE Bridge |     |  - Danger Perimeters  |     |  - P-256 WebCrypto    |
+-----------------------+     +-----------------------+     +-----------------------+
```

### 2.1 Store-and-Forward Multi-Hop Mesh Routing
- **Loop Prevention**: Every packet carries a cryptographically verifiable UUID and a maximum hop limit (TTL). Nodes maintain a local cache of seen packet IDs (`seenPacketIds: Set<string>`) to discard duplicate broadcasts.
- **Relay Path History**: As packets hop through intermediate nodes (`Node A → Node B → Node C`), each hop appends its identifier to the `relayPath` array, ensuring complete transparency and diagnostic visibility.
- **Opportunistic Offline Caching**: When a target peer is out of radio range, packets are placed in the device's persistent local queue. The moment a compatible peer beacon is discovered, the queue flushes and forwards cached messages.

### 2.2 Strict Emergency Color Spectrum
The user interface adheres strictly to a standardized emergency color spectrum:
- **GREEN (`#239B62`) = SAFE**: Confirmed safe people, verified relief shelters, operational medical clinics, resolved emergency calls.
- **RED (`#DC4545`) = DANGER**: Critical SOS alerts, trapped survivors, flash flood perimeters, structural collapse zones.
- **AMBER (`#D99A32`) = WARNING**: Unverified community hazard reports, caution sectors, degraded mesh health.
- **CYAN (`#62BFCB`) = NETWORK**: Active peer links, WebRTC connections, relay routes, radio telemetry.
- **BLUE (`#2A7BB5` / `#6686A8`) = INFORMATION**: Navigation landmarks, informational advisories, system logs.

---

## 3. Key Functional Modules

| Module | Technical Implementation | Description |
| :--- | :--- | :--- |
| **Landing Page** | Framer Motion & Dynamic Canvas | High-impact visual introduction with live topology animation and 3-hop explainer. |
| **Emergency SOS** | High-Priority Mesh Flood | Generates instant distress beacon with GPS coordinates, medical triage notes, and relay tracking. |
| **Network Radar** | 360° Circular Sweep Canvas | Real-time radio proximity radar displaying RSSI, battery levels, and peer capabilities. |
| **Rescue Map** | Leaflet + OpenStreetMap + Google Maps | Offline-ready interactive map displaying green shelters, red danger zones, and blue services. |
| **Offline Map Manager** | IndexedDB Blob Cache | Allows downloading regional vector map packages for genuine offline navigation without cellular data. |
| **Offline Messaging** | P-256 WebCrypto & AES-GCM | Encrypted group broadcast and 1-to-1 direct messaging with delivery indicators (`QUEUED`, `SENT`, `RELAYED`, `DELIVERED`). |
| **Network Lab** | 3-Device Interactive Simulator | Demonstrates `Device A → Device B → Device C` routing, link disconnection, and store-and-forward queueing. |
| **Shadow AI** | Google Gemini 1.5 Flash + Rule Engine | Supplementary triage assistant with seamless fallback to an embedded first-aid and evacuation rule engine when offline. |
| **Rescue Coordination** | Responder Dispatch Console | Role-based incident triage queue (Critical P1, Urgent P2, Monitor P3) with assignment workflow. |
| **Device Manager** | WebRTC SCTP DataChannels | Handles QR pairing and manual SDP exchange without a central signaling server. |

---

## 4. Academic Evaluation: Network Lab Demonstration Guide

For faculty evaluation and technical presentations, open the **Network Lab (Live Demo)** page in the sidebar:

1. **Baseline Flow (`A → B → C`)**:
   - Click **"Send Test Emergency Packet"**.
   - Observe packet creation at Device A, verification and duplicate check at Device B, and final delivery at Device C with acknowledgment.
2. **Terrain Obstruction / Link Breakage**:
   - Click **"Disconnect Device B"** (simulating a power loss or physical blockage).
   - Click **"Send Test Emergency Packet"**.
   - Watch the Store-and-Forward mechanism engage: Device A detects the failure and stores the packet in its local queue.
3. **Link Restoration & Queue Flush**:
   - Click **"Reconnect Device B"**.
   - Watch the cached packet automatically flush from the queue and successfully relay to Device C!
4. **Real Multi-Tab Testing**:
   - Open Shadow Network in two separate browser windows side-by-side.
   - Observe cross-tab discovery over `BroadcastChannel` and real-time message exchange between simulated independent devices.

---

## 5. Android Companion Architecture (Kotlin Reference)

In addition to the web mesh client, Shadow Network defines a native Android background service (`ShadowMeshBleService.kt` in `src/native/AndroidCompanionSpec.ts`) that runs an autonomous Bluetooth Low Energy GATT server and client.

### BLE GATT Service Specifications:
- **Service UUID**: `0000FEAA-0000-1000-8000-00805F9B34FB`
- **Packet Characteristic**: `00002A06-0000-1000-8000-00805F9B34FB` (Read/Write/Notify)
- **Beacon Characteristic**: `00002A19-0000-1000-8000-00805F9B34FB` (Read/Notify)

---

## 6. Setup and Running

### Prerequisites
- Node.js v18+ (tested on Node v24)
- npm v9+

### Quick Start
```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build production bundle
npm run build
```

---

## 7. Technology Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Framer Motion
- **Cryptography**: W3C Web Cryptography API (`window.crypto.subtle`)
- **Mapping**: Leaflet 1.9, OpenStreetMap Vector Data, Google Maps API compatibility layer
- **Networking**: WebRTC SCTP DataChannels, HTML5 BroadcastChannel Bus
- **AI Intelligence**: Google Gemini 1.5 Flash API + Embedded Offline Triage Rule Engine
- **Database (Optional Cloud Sync)**: Supabase PostgreSQL + PostGIS (see `supabase_schema.sql`)

---

*Shadow Network – Academic Capstone Project (B.Tech Computer Science & Engineering).*
