import React, { useState } from 'react';
import { 
  Radio, 
  Wifi, 
  WifiOff, 
  MapPin, 
  Bell, 
  ShieldAlert, 
  User, 
  Sparkles, 
  Share2, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMesh } from '../../context/MeshContext';
import { useAlerts } from '../../context/AlertsContext';
import { useModal } from '../../context/ModalContext';

interface NavbarProps {
  onNavigate: (view: string) => void;
  currentView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentView }) => {
  const { profile } = useAuth();
  const { isOnline, networkHealth, peers } = useMesh();
  const { myActiveSOS } = useAlerts();
  const { openModal } = useModal();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const connectedPeersCount = peers.filter((p) => p.status === 'CONNECTED').length;

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-[#E5E9ED] px-4 lg:px-8 flex items-center justify-between shadow-sm">
      {/* Brand & Network Status */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => onNavigate('OVERVIEW')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#34465D] to-[#233142] flex items-center justify-center shadow-md shadow-[#34465D]/20 group-hover:scale-105 transition-transform">
            <Radio className="w-5 h-5 text-[#62BFCB] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-wider text-[#34465D]">
                SHADOW<span className="text-[#62BFCB]">.NET</span>
              </span>
              <span className="text-[10px] font-semibold tracking-widest px-1.5 py-0.5 rounded bg-[#EAF0F6] text-[#6686A8] uppercase border border-[#D3DAE2]">
                P2P MESH
              </span>
            </div>
            <p className="text-[11px] text-[#6686A8] hidden sm:block font-medium">
              When the Network Falls, Humanity Connects
            </p>
          </div>
        </button>

        {/* Real-time Mesh Health Pill */}
        <div className="hidden md:flex items-center gap-2 pl-4 border-l border-[#E5E9ED]">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
              networkHealth === 'EXCELLENT'
                ? 'bg-[#E8F5E9] text-[#239B62] border border-[#239B62]/30'
                : networkHealth === 'DEGRADED'
                ? 'bg-[#FFF8E1] text-[#D99A32] border border-[#D99A32]/30'
                : 'bg-[#FFEBEE] text-[#DC4545] border border-[#DC4545]/30'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                networkHealth === 'EXCELLENT'
                  ? 'bg-[#239B62] animate-ping'
                  : networkHealth === 'DEGRADED'
                  ? 'bg-[#D99A32]'
                  : 'bg-[#DC4545]'
              }`}
            />
            <span>
              {networkHealth === 'EXCELLENT'
                ? `Mesh Active (${connectedPeersCount} Peers)`
                : networkHealth === 'DEGRADED'
                ? `Mesh Degraded (${connectedPeersCount} Peer)`
                : 'Isolated Node'}
            </span>
          </div>

          {/* Cellular / Internet indicator */}
          <div
            className="flex items-center gap-1 text-[11px] font-medium text-[#6686A8] px-2 py-1 rounded bg-[#F4F5F3] border border-[#E5E9ED]"
            title={isOnline ? 'Cellular / WAN Internet Available' : 'No Internet - Mesh Relaying Active'}
          >
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-[#239B62]" />
                <span>Internet Linked</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[#D99A32]" />
                <span className="text-[#D99A32] font-semibold">Offline Mesh Only</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right Actions: Quick SOS, AI, Location, Profile */}
      <div className="flex items-center gap-2.5">
        {/* Floating Quick Emergency SOS Button */}
        <button
          onClick={() => openModal('SOS_CONFIRM')}
          className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-md ${
            myActiveSOS
              ? 'bg-[#DC4545] text-white animate-bounce shadow-glow-danger'
              : 'bg-gradient-to-r from-[#DC4545] to-[#B71C1C] text-white hover:scale-105 active:scale-95 shadow-[#DC4545]/30'
          }`}
        >
          <ShieldAlert className="w-4 h-4 animate-pulse" />
          <span>{myActiveSOS ? 'SOS ACTIVE (VIEW)' : 'EMERGENCY SOS'}</span>
        </button>

        {/* AI Assistant Quick Pill */}
        <button
          onClick={() => openModal('AI_ASSISTANT')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#EAF0F6] text-[#34465D] hover:bg-[#D8E6F3] border border-[#6686A8]/30 transition-all"
        >
          <Sparkles className="w-4 h-4 text-[#62BFCB]" />
          <span>Shadow AI</span>
        </button>

        {/* Location Indicator */}
        <button
          onClick={() => openModal('LOCATION_PERMISSION')}
          className="p-2 rounded-xl text-[#34465D] hover:bg-[#EAF0F6] transition-colors relative"
          title="Location Permission & GPS Status"
        >
          <MapPin className="w-5 h-5 text-[#6686A8]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#239B62]" />
        </button>

        {/* QR Identity button */}
        <button
          onClick={() => openModal('QR_PAIRING')}
          className="p-2 rounded-xl text-[#34465D] hover:bg-[#EAF0F6] transition-colors"
          title="Emergency QR Identity & Pairing"
        >
          <Share2 className="w-5 h-5 text-[#62BFCB]" />
        </button>

        {/* Profile menu dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-[#E5E9ED] hover:border-[#6686A8] bg-white transition-all shadow-sm"
          >
            <div className="w-7 h-7 rounded-lg bg-[#34465D] text-white flex items-center justify-center font-bold text-xs">
              {profile.displayName.substring(0, 2).toUpperCase()}
            </div>
            <div className="text-left hidden lg:block">
              <p className="text-xs font-bold text-[#34465D] truncate max-w-[100px]">
                {profile.displayName}
              </p>
              <p className="text-[10px] text-[#6686A8] leading-none font-mono">
                {profile.id.substring(profile.id.length - 8)}
              </p>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white/95 backdrop-blur-md rounded-2xl border border-[#E5E9ED] shadow-xl p-3 z-50 animate-in fade-in zoom-in-95">
              <div className="p-2 border-b border-[#E5E9ED] mb-2">
                <p className="text-sm font-bold text-[#34465D]">{profile.displayName}</p>
                <p className="text-xs text-[#6686A8] font-mono">{profile.id}</p>
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#239B62] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Safety Status: {profile.safetyStatus}</span>
                </div>
              </div>

              <div className="space-y-1 text-xs font-medium text-[#34465D]">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('SAFETY');
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#EAF0F6] flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-[#D99A32]" />
                  <span>Update Safety Status</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('SETTINGS');
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#EAF0F6] flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-[#6686A8]" />
                  <span>Profile & Privacy Settings</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    openModal('LOGOUT_CONFIRM');
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#FFEBEE] text-[#DC4545] flex items-center gap-2 font-semibold"
                >
                  <span>Reset / Switch Node Identity</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
