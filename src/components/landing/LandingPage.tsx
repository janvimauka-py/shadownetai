import React from 'react';
import { 
  Radio, 
  ShieldAlert, 
  MessageSquare, 
  Map, 
  ArrowRight, 
  Cpu, 
  Lock, 
  WifiOff, 
  Share2, 
  CheckCircle2, 
  Sparkles,
  Layers,
  HeartHandshake
} from 'lucide-react';
import { NetworkCanvas } from './NetworkCanvas';

interface LandingPageProps {
  onEnterNetwork: () => void;
  onExploreLab: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterNetwork, onExploreLab }) => {
  return (
    <div className="min-h-screen bg-[#F4F5F3] text-[#34465D] selection:bg-[#62BFCB] selection:text-white">
      {/* Top Banner Navigation */}
      <nav className="h-20 border-b border-[#E5E9ED] bg-white/80 backdrop-blur-md sticky top-0 z-40 px-6 lg:px-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#34465D] to-[#233142] flex items-center justify-center shadow-md shadow-[#34465D]/20">
            <Radio className="w-5 h-5 text-[#62BFCB] animate-pulse" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-wider text-[#34465D]">
              SHADOW<span className="text-[#62BFCB]"> NETWORK</span>
            </span>
            <p className="text-[11px] text-[#6686A8] font-medium leading-none">
              Decentralized Emergency Mesh Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onExploreLab}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#34465D] hover:bg-[#EAF0F6] border border-[#D3DAE2] transition-colors"
          >
            <span>Network Lab Demo</span>
          </button>
          <button
            onClick={onEnterNetwork}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] shadow-md shadow-[#34465D]/20 hover:scale-105 active:scale-95 transition-all"
          >
            <span>ENTER NETWORK</span>
            <ArrowRight className="w-4 h-4 text-[#62BFCB]" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 px-6 lg:px-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Text */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EAF0F6] border border-[#62BFCB]/30 text-xs font-bold text-[#34465D]">
              <span className="w-2 h-2 rounded-full bg-[#239B62] animate-ping" />
              <span>B.Tech Capstone Technology Project</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#34465D] tracking-tight leading-tight">
              When the Network Falls, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#62BFCB] via-[#6686A8] to-[#34465D]">
                Humanity Connects.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#6686A8] font-normal leading-relaxed max-w-xl">
              An intelligent decentralized communication system designed to keep communities connected when traditional cellular towers, power grids, and internet backbones fail during natural disasters and emergencies.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onEnterNetwork}
                className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-[#34465D] to-[#233142] text-white hover:scale-105 shadow-xl shadow-[#34465D]/25 transition-all"
              >
                <span>ENTER EMERGENCY NETWORK</span>
                <ArrowRight className="w-4 h-4 text-[#62BFCB]" />
              </button>

              <button
                onClick={onExploreLab}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold bg-white text-[#34465D] hover:bg-[#F4F5F3] border border-[#E5E9ED] shadow-sm transition-all"
              >
                <span>EXPLORE HOW IT WORKS</span>
              </button>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E5E9ED]">
              <div>
                <p className="text-xl font-extrabold text-[#34465D]">0%</p>
                <p className="text-xs text-[#6686A8]">Internet Required for Mesh</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#62BFCB]">P-256</p>
                <p className="text-xs text-[#6686A8]">End-to-End Encryption</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#239B62]">100%</p>
                <p className="text-xs text-[#6686A8]">Browser WebRTC & BLE Ready</p>
              </div>
            </div>
          </div>

          {/* Interactive Hero Canvas Visualization */}
          <div className="lg:col-span-5 h-[420px] rounded-3xl bg-white/70 backdrop-blur-md border border-[#E5E9ED] shadow-2xl relative overflow-hidden flex flex-col">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full border border-[#E5E9ED] text-[11px] font-bold text-[#34465D]">
              <Radio className="w-3.5 h-3.5 text-[#62BFCB] animate-pulse" />
              <span>Live Mesh Topology Simulator</span>
            </div>
            <NetworkCanvas />
          </div>
        </div>
      </section>

      {/* 3 Core Pillar Feature Sections */}
      <section className="py-16 px-6 lg:px-16 bg-white/50 border-y border-[#E5E9ED]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#34465D]">
              Engineered for Extreme Scenarios
            </h2>
            <p className="text-xs sm:text-sm text-[#6686A8] mt-2">
              Three synchronized engineering pillars ensuring zero communication blackouts during cyclones, earthquakes, and grid failures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Decentralized Communication */}
            <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-xl transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E0F7FA] text-[#006064] flex items-center justify-center">
                <Radio className="w-6 h-6 text-[#62BFCB]" />
              </div>
              <h3 className="text-lg font-bold text-[#34465D]">1. Decentralized Communication</h3>
              <p className="text-xs text-[#6686A8] leading-relaxed">
                Peer-to-peer WebRTC DataChannels and cross-device radio links form an autonomous ad-hoc mesh. Every device acts as a relay node, extending reach across blocked zones without cell towers.
              </p>
              <ul className="text-xs space-y-1.5 text-[#34465D] font-medium pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#239B62]" /> Multi-hop store-and-forward routing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#239B62]" /> Loop prevention & hop TTL suppression
                </li>
              </ul>
            </div>

            {/* 2. Emergency Rescue Coordination */}
            <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-xl transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFEBEE] text-[#B71C1C] flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-[#DC4545]" />
              </div>
              <h3 className="text-lg font-bold text-[#34465D]">2. Emergency Rescue Coordination</h3>
              <p className="text-xs text-[#6686A8] leading-relaxed">
                Prioritized distress beacons with triage categorization (Medical, Trapped, Evacuation). Real-time map overlays with verified shelters, hazard red-zones, and responder dispatch consoles.
              </p>
              <ul className="text-xs space-y-1.5 text-[#34465D] font-medium pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#239B62]" /> High-priority SOS broadcast flood
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#239B62]" /> Verified safe zones & shelter triage
                </li>
              </ul>
            </div>

            {/* 3. Offline-First Messaging */}
            <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-xl transition-all space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#E8F5E9] text-[#1B5E20] flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-[#239B62]" />
              </div>
              <h3 className="text-lg font-bold text-[#34465D]">3. Offline-First Messaging</h3>
              <p className="text-xs text-[#6686A8] leading-relaxed">
                Fully functional local persistence using IndexedDB and cryptographic message sealing. Packets are stored locally when recipients are out of range and opportunistically forwarded on peer contact.
              </p>
              <ul className="text-xs space-y-1.5 text-[#34465D] font-medium pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#239B62]" /> P-256 Web Crypto ECDSA & AES-GCM
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#239B62]" /> Opportunistic packet retry queue
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Device Hop Visualizer Section */}
      <section className="py-16 px-6 lg:px-16">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-[#E5E9ED] p-8 lg:p-12 shadow-lg space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-[11px] font-bold text-[#62BFCB] uppercase tracking-wider">
              HOW PACKETS TRAVEL IN ZERO-CONNECTIVITY ZONES
            </span>
            <h2 className="text-2xl font-extrabold text-[#34465D] mt-1">
              Multi-Hop Store-and-Forward Routing
            </h2>
            <p className="text-xs text-[#6686A8] mt-2">
              If Node A cannot directly reach Node C, intermediate Node B acts as a relay hop.
            </p>
          </div>

          {/* Interactive 3-Device Node Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center relative">
            {/* Device A */}
            <div className="p-5 rounded-2xl bg-[#F4F5F3] border-2 border-[#62BFCB] text-center space-y-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#62BFCB] text-white font-bold text-[10px]">
                SOURCE NODE A
              </span>
              <h4 className="font-bold text-sm text-[#34465D]">Originating Device</h4>
              <p className="text-[11px] text-[#6686A8]">
                Generates encrypted SOS packet. Checks direct routing table; Node C is out of range.
              </p>
              <div className="text-[10px] font-mono bg-white p-2 rounded-lg border border-[#E5E9ED] text-left">
                Hop Count: 1 / 5 <br />
                Target: Node C (*)
              </div>
            </div>

            {/* Device B (Relay) */}
            <div className="p-5 rounded-2xl bg-[#F4F5F3] border-2 border-[#D99A32] text-center space-y-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#D99A32] text-white font-bold text-[10px]">
                RELAY NODE B
              </span>
              <h4 className="font-bold text-sm text-[#34465D]">Intermediate Hop</h4>
              <p className="text-[11px] text-[#6686A8]">
                Receives packet, checks seen cache (prevents loops), appends self to relay path, forwards to Node C.
              </p>
              <div className="text-[10px] font-mono bg-white p-2 rounded-lg border border-[#E5E9ED] text-left">
                Path: [Node A → Node B] <br />
                Hop: 2 / 5
              </div>
            </div>

            {/* Device C (Destination) */}
            <div className="p-5 rounded-2xl bg-[#F4F5F3] border-2 border-[#239B62] text-center space-y-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#239B62] text-white font-bold text-[10px]">
                DESTINATION NODE C
              </span>
              <h4 className="font-bold text-sm text-[#34465D]">Responder Unit</h4>
              <p className="text-[11px] text-[#6686A8]">
                Receives emergency packet, decrypts payload, logs GPS coordinates on map, dispatches boat team.
              </p>
              <div className="text-[10px] font-mono bg-white p-2 rounded-lg border border-[#E5E9ED] text-left text-[#239B62] font-bold">
                STATUS: DELIVERED <br />
                Ack beacon transmitted
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={onExploreLab}
              className="px-6 py-3 rounded-xl font-bold text-xs bg-[#EAF0F6] text-[#34465D] hover:bg-[#DCE7F2] border border-[#62BFCB]/40 flex items-center gap-2"
            >
              <span>Test Live Packet Hop in Network Lab Simulator</span>
              <ArrowRight className="w-4 h-4 text-[#62BFCB]" />
            </button>
          </div>
        </div>
      </section>

      {/* Technology Architecture Section */}
      <section className="py-16 px-6 lg:px-16 bg-white/60 border-t border-[#E5E9ED]">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-2xl font-extrabold text-[#34465D]">
              Underlying Technology Architecture
            </h2>
            <p className="text-xs text-[#6686A8] mt-2">
              Rigorous B.Tech computer networking, distributed systems, and cryptographic design.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E5E9ED] space-y-2 shadow-sm">
              <Cpu className="w-5 h-5 text-[#62BFCB]" />
              <h4 className="font-bold text-sm text-[#34465D]">WebRTC DataChannels</h4>
              <p className="text-xs text-[#6686A8]">
                Direct browser-to-browser SCTP channels with zero intermediary servers once ICE connection is established via QR/SDP.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E5E9ED] space-y-2 shadow-sm">
              <Lock className="w-5 h-5 text-[#239B62]" />
              <h4 className="font-bold text-sm text-[#34465D]">Web Cryptography API</h4>
              <p className="text-xs text-[#6686A8]">
                ECDSA P-256 digital signatures for origin authentication and AES-256-GCM symmetric encryption for message privacy.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E5E9ED] space-y-2 shadow-sm">
              <Layers className="w-5 h-5 text-[#6686A8]" />
              <h4 className="font-bold text-sm text-[#34465D]">Offline Vector Maps</h4>
              <p className="text-xs text-[#6686A8]">
                Pre-cached OpenStreetMap & Leaflet vector tiles and safe shelter points of interest running without cellular data.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E5E9ED] space-y-2 shadow-sm">
              <Sparkles className="w-5 h-5 text-[#D99A32]" />
              <h4 className="font-bold text-sm text-[#34465D]">Google Gemini AI</h4>
              <p className="text-xs text-[#6686A8]">
                Online Gemini 1.5 Flash assistant with intelligent local rule-based triage fallback when offline.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 lg:px-16 bg-[#34465D] text-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#62BFCB]" />
              <span className="font-extrabold text-base tracking-wider">SHADOW NETWORK</span>
            </div>
            <p className="text-white/70 leading-relaxed">
              When the Network Falls, Humanity Connects. A next-generation decentralized emergency mesh platform.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-white mb-2 uppercase text-[11px] tracking-wider text-[#62BFCB]">Features</h5>
            <ul className="space-y-1.5 text-white/70">
              <li>P2P WebRTC Mesh</li>
              <li>Emergency SOS Broadcast</li>
              <li>Network Radar</li>
              <li>Safe Zone Intelligence</li>
              <li>Shadow AI Assistant</li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-2 uppercase text-[11px] tracking-wider text-[#62BFCB]">Engineering</h5>
            <ul className="space-y-1.5 text-white/70">
              <li>Store & Forward Routing</li>
              <li>Loop Suppression</li>
              <li>WebCrypto P-256</li>
              <li>Android BLE Protocol</li>
              <li>Network Lab Simulator</li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-2 uppercase text-[11px] tracking-wider text-[#62BFCB]">Documentation</h5>
            <p className="text-white/70 leading-relaxed">
              Designed as an advanced B.Tech Capstone Project. Compliant with disaster management and humanitarian technology standards.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/60">
          <p>© 2026 SHADOW NETWORK. All rights reserved.</p>
          <p>Decentralized Peer-to-Peer Emergency Mesh System</p>
        </div>
      </footer>
    </div>
  );
};
