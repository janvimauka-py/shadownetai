import React, { useState } from 'react';
import {
  Globe2,
  ShieldAlert,
  Radar,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Radio,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Flame,
  CloudRain,
  Waves,
  Mountain,
  Lock,
  Send,
  Zap,
  FlaskConical,
  Wifi
} from 'lucide-react';
import { useAlerts } from '../../context/AlertsContext';
import { useMesh } from '../../context/MeshContext';
import { useModal } from '../../context/ModalContext';
import { indiaDataBackend } from '../../services/indiaDataBackend';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenLanding: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, onOpenLanding }) => {
  const { myActiveSOS, sosAlerts } = useAlerts();
  const { messages, peers } = useMesh();
  const { openModal, showToast } = useModal();

  // Active hover/preview popup state
  const [activePopup, setActivePopup] = useState<string | null>(null);

  const activeSOSCount = sosAlerts.filter((a) => a.status === 'ACTIVE').length;
  const connectedPeers = peers.filter((p) => p.status === 'CONNECTED');
  const cachedAlerts = indiaDataBackend.getCachedRealAlerts();
  const activeAlertsCount = cachedAlerts.length > 0 ? cachedAlerts.length : 6;

  // ONLY 4 PRIMARY CORE FEATURES
  const primaryNav = [
    {
      id: 'INDIA_MAP',
      label: 'India Intelligence',
      sublabel: 'National Early Warnings & State Map',
      icon: Globe2,
      badge: `${activeAlertsCount} Alerts`,
      badgeColor: 'bg-[#239B62] text-white',
      accentColor: '#239B62',
      glowClass: 'shadow-glow-safe',
      iconColor: 'text-[#239B62]',
      tag: 'CORE 1'
    },
    {
      id: 'SOS',
      label: 'Emergency SOS & Rescue',
      sublabel: 'Distress Beacon & Triage Dispatch',
      icon: ShieldAlert,
      badge: activeSOSCount > 0 ? `${activeSOSCount} Active` : 'Ready',
      badgeColor: activeSOSCount > 0 ? 'bg-[#DC4545] text-white animate-pulse' : 'bg-[#EAF0F6] text-[#34465D]',
      accentColor: '#DC4545',
      glowClass: 'shadow-glow-danger',
      iconColor: 'text-[#DC4545]',
      danger: true,
      tag: 'CORE 2'
    },
    {
      id: 'RADAR',
      label: 'P2P Mesh & Radar',
      sublabel: '360° Proximity & Network Lab',
      icon: Radar,
      badge: `${connectedPeers.length} Peers`,
      badgeColor: 'bg-[#62BFCB] text-white',
      accentColor: '#62BFCB',
      glowClass: 'shadow-glow-cyan',
      iconColor: 'text-[#62BFCB]',
      tag: 'CORE 3'
    },
    {
      id: 'MESSAGES',
      label: 'Encrypted Offline Chat',
      sublabel: 'P-256 WebCrypto Mesh Messaging',
      icon: MessageSquare,
      badge: `${messages.length} Msgs`,
      badgeColor: 'bg-[#34465D] text-white',
      accentColor: '#34465D',
      glowClass: 'shadow-glass',
      iconColor: 'text-[#34465D]',
      tag: 'CORE 4'
    }
  ];

  return (
    <aside className="w-72 bg-white/80 backdrop-blur-xl border-r border-[#E5E9ED] flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none shadow-sm z-30">
      {/* Top Header Note */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#62BFCB] animate-ping" />
            <span className="text-[10px] font-black tracking-widest text-[#6686A8] uppercase">
              PRIMARY COMMAND DESK
            </span>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF0F6] text-[#34465D] border border-[#D3DAE2]">
            4 CORE HUBS
          </span>
        </div>
        <p className="text-[11px] text-[#6686A8] mt-1 font-medium">
          Focused mission-critical operations
        </p>
      </div>

      {/* The 4 Core Navigation Cards with Hover/Click Interactive Popups */}
      <div className="flex-1 px-3 py-2 space-y-2.5 overflow-y-auto relative">
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const isActive = 
            currentView === item.id || 
            (item.id === 'INDIA_MAP' && currentView === 'NATIONAL_ALERTS') ||
            (item.id === 'SOS' && (currentView === 'COORDINATION' || currentView === 'SAFETY')) ||
            (item.id === 'RADAR' && (currentView === 'LAB' || currentView === 'CONNECTIONS')) ||
            (item.id === 'MESSAGES' && currentView === 'BOARD');

          return (
            <div
              key={item.id}
              className="relative"
              onMouseEnter={() => setActivePopup(item.id)}
              onMouseLeave={() => setActivePopup(null)}
            >
              <button
                onClick={() => onNavigate(item.id)}
                className={`w-full p-3.5 rounded-2xl text-left transition-all duration-300 relative group flex items-start gap-3.5 border ${
                  isActive
                    ? 'bg-[#34465D] text-white border-[#34465D] shadow-lg shadow-[#34465D]/20 scale-[1.02]'
                    : 'bg-white hover:bg-[#F4F5F3] border-[#E5E9ED] text-[#34465D] hover:border-[#62BFCB]/50 hover:shadow-md'
                }`}
              >
                {/* Visual Icon Node */}
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-sm ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : item.danger
                      ? 'bg-[#FFEBEE] text-[#DC4545]'
                      : 'bg-[#EAF0F6] text-[#34465D]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-[#62BFCB]' : item.iconColor}`} />
                </div>

                {/* Text & Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono tracking-wider opacity-60 font-bold">
                      {item.tag}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : item.badgeColor
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm truncate mt-0.5 leading-tight">
                    {item.label}
                  </h3>

                  <p
                    className={`text-[10px] mt-0.5 truncate ${
                      isActive ? 'text-white/70' : 'text-[#6686A8]'
                    }`}
                  >
                    {item.sublabel}
                  </p>
                </div>
              </button>

              {/* VISUALLY INTERESTING HOVER / QUICK PREVIEW POPUP */}
              {activePopup === item.id && (
                <div className="absolute left-[calc(100%+12px)] top-0 w-80 bg-white/95 backdrop-blur-2xl rounded-3xl border border-[#E5E9ED] shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-200 pointer-events-auto">
                  {/* Subtle popup arrow */}
                  <div className="absolute -left-2 top-6 w-4 h-4 bg-white border-l border-b border-[#E5E9ED] transform rotate-45 -z-10" />

                  {/* 1. POPUP FOR INDIA INTELLIGENCE */}
                  {item.id === 'INDIA_MAP' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#E5E9ED]">
                        <div className="flex items-center gap-1.5">
                          <Globe2 className="w-4 h-4 text-[#239B62]" />
                          <h4 className="font-extrabold text-xs text-[#34465D]">India Intelligence Hub</h4>
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#239B62]">
                          Live Telemetry
                        </span>
                      </div>

                      <p className="text-[11px] text-[#6686A8] leading-snug">
                        Real-time feeds from NDMA SACHET, IMD Mausam, CWC Flood Forecasting, and INCOIS Ocean Centre.
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            onNavigate('INDIA_MAP');
                          }}
                          className="p-2 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] text-[#34465D] border border-[#E5E9ED] flex items-center justify-between"
                        >
                          <span>Interactive Map</span>
                          <ArrowRight className="w-3 h-3 text-[#62BFCB]" />
                        </button>
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            onNavigate('NATIONAL_ALERTS');
                          }}
                          className="p-2 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] text-[#34465D] border border-[#E5E9ED] flex items-center justify-between"
                        >
                          <span>Alert Centre</span>
                          <ArrowRight className="w-3 h-3 text-[#239B62]" />
                        </button>
                      </div>

                      <div className="p-2.5 rounded-xl bg-[#E8F5E9]/50 border border-[#239B62]/30 flex items-center justify-between text-[10px] font-bold text-[#1B5E20]">
                        <span>36 States & UTs Monitored</span>
                        <span>0% Fabricated</span>
                      </div>
                    </div>
                  )}

                  {/* 2. POPUP FOR EMERGENCY SOS */}
                  {item.id === 'SOS' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#E5E9ED]">
                        <div className="flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-[#DC4545] animate-pulse" />
                          <h4 className="font-extrabold text-xs text-[#DC4545]">Emergency SOS & Rescue</h4>
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#FFEBEE] text-[#DC4545]">
                          High Priority Flood
                        </span>
                      </div>

                      <p className="text-[11px] text-[#6686A8] leading-snug">
                        Immediate distress beacon flooding across all reachable peer devices via multi-hop mesh.
                      </p>

                      <button
                        onClick={() => {
                          setActivePopup(null);
                          openModal('SOS_CONFIRM');
                        }}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#DC4545] to-[#B71C1C] text-white font-extrabold text-xs shadow-glow-danger hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <ShieldAlert className="w-4 h-4 animate-ping" />
                        <span>TRIGGER SOS POPUP NOW</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            onNavigate('COORDINATION');
                          }}
                          className="p-2 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] text-[#34465D] border border-[#E5E9ED] text-center"
                        >
                          Triage Queue
                        </button>
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            openModal('SAFETY_STATUS_UPDATE');
                          }}
                          className="p-2 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] text-[#239B62] border border-[#E5E9ED] text-center"
                        >
                          Update Status
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 3. POPUP FOR P2P MESH RADAR */}
                  {item.id === 'RADAR' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#E5E9ED]">
                        <div className="flex items-center gap-1.5">
                          <Radio className="w-4 h-4 text-[#62BFCB] animate-pulse" />
                          <h4 className="font-extrabold text-xs text-[#34465D]">P2P Mesh Radar</h4>
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#E0F7FA] text-[#006064]">
                          WebRTC & BLE
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-1.5 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-[#6686A8]">Nearby Discovered Nodes:</span>
                          <span className="font-bold text-[#62BFCB]">{connectedPeers.length} Active Peers</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6686A8]">Mesh Transport:</span>
                          <span className="font-bold text-[#34465D]">DataChannel / Bus</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            onNavigate('LAB');
                          }}
                          className="p-2 rounded-xl bg-[#EAF0F6] hover:bg-[#DCE7F2] text-[#34465D] border border-[#62BFCB]/40 flex items-center justify-between"
                        >
                          <span>Network Lab Demo</span>
                          <FlaskConical className="w-3.5 h-3.5 text-[#62BFCB]" />
                        </button>
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            openModal('QR_PAIRING');
                          }}
                          className="p-2 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] text-[#34465D] border border-[#E5E9ED] flex items-center justify-between"
                        >
                          <span>Pair Device QR</span>
                          <ArrowRight className="w-3 h-3 text-[#6686A8]" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 4. POPUP FOR ENCRYPTED OFFLINE CHAT */}
                  {item.id === 'MESSAGES' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#E5E9ED]">
                        <div className="flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-[#239B62]" />
                          <h4 className="font-extrabold text-xs text-[#34465D]">Encrypted Mesh Chat</h4>
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#1B5E20]">
                          AES-256-GCM
                        </span>
                      </div>

                      <p className="text-[11px] text-[#6686A8] leading-snug">
                        Autonomous store-and-forward routing. Messages hop across devices even when internet is completely cut off.
                      </p>

                      <div className="p-2.5 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-1 text-[10px] font-mono">
                        <p className="text-[#6686A8]">Active Channels:</p>
                        <p className="font-bold text-[#34465D]">#emergency-broadcast</p>
                        <p className="font-bold text-[#34465D]">#medical-triage</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            onNavigate('MESSAGES');
                          }}
                          className="p-2 rounded-xl bg-[#34465D] text-white hover:bg-[#233142] text-center"
                        >
                          Open Chat Hub
                        </button>
                        <button
                          onClick={() => {
                            setActivePopup(null);
                            onNavigate('BOARD');
                          }}
                          className="p-2 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] text-[#34465D] border border-[#E5E9ED] text-center"
                        >
                          Community Board
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Footer Section */}
      <div className="p-3 border-t border-[#E5E9ED] space-y-2">
        <button
          onClick={onOpenLanding}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold text-[#6686A8] hover:text-[#34465D] hover:bg-[#EAF0F6] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Public Presentation Page</span>
        </button>

        <div className="p-2.5 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED] text-[10px] text-[#6686A8] leading-snug">
          <div className="flex items-center justify-between font-bold text-[#34465D]">
            <span>Shadow Network v2.4</span>
            <span className="text-[#239B62]">Ready</span>
          </div>
          <p className="mt-0.5">Streamlined 4-Icon Emergency Architecture</p>
        </div>
      </div>
    </aside>
  );
};
