import React from 'react';
import { 
  Radio, 
  ShieldAlert, 
  HeartPulse, 
  MessageSquare, 
  Activity, 
  Clock, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  ArrowUpRight,
  Wifi
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMesh } from '../../context/MeshContext';
import { useAlerts } from '../../context/AlertsContext';
import { useModal } from '../../context/ModalContext';

interface OverviewViewProps {
  onNavigate: (view: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  const { profile } = useAuth();
  const { peers, networkHealth, queuedPacketsCount, activityLogs } = useMesh();
  const { sosAlerts, myActiveSOS } = useAlerts();
  const { openModal } = useModal();

  const connectedPeers = peers.filter((p) => p.status === 'CONNECTED');
  const activeSOSList = sosAlerts.filter((a) => a.status === 'ACTIVE' || a.status === 'ASSIGNED');

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Active Distress Notification Banner if user has active SOS */}
      {myActiveSOS && (
        <div className="p-4 rounded-2xl bg-[#FFEBEE] border-2 border-[#DC4545] text-[#B71C1C] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-glow-danger animate-pulse">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-[#DC4545] shrink-0" />
            <div>
              <p className="font-extrabold text-sm tracking-wide">
                ACTIVE SOS DISTRESS BEACON TRANSMITTING [{myActiveSOS.id}]
              </p>
              <p className="text-xs opacity-90">
                Category: {myActiveSOS.category} • Relayed through {myActiveSOS.relayCount} mesh hops • Responders alerted
              </p>
            </div>
          </div>
          <button
            onClick={() => openModal('SOS_DETAILS', myActiveSOS)}
            className="px-4 py-2 rounded-xl bg-[#DC4545] text-white font-bold text-xs hover:bg-[#B71C1C] transition-colors whitespace-nowrap"
          >
            Manage Distress Alert
          </button>
        </div>
      )}

      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Emergency Command Dashboard
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Node Identity: <span className="font-mono font-bold text-[#34465D]">{profile.id}</span> • Role: <span className="font-bold text-[#239B62]">{profile.role}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openModal('SAFETY_STATUS_UPDATE')}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#E8F5E9] text-[#239B62] hover:bg-[#C8E6C9] border border-[#239B62]/30 flex items-center gap-1.5 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Update Safety Status</span>
          </button>
          <button
            onClick={() => openModal('SOS_CONFIRM')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#DC4545] text-white hover:bg-[#B71C1C] shadow-md shadow-[#DC4545]/25 flex items-center gap-1.5 transition-all"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>TRIGGER SOS</span>
          </button>
        </div>
      </div>

      {/* 6 Key Status Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* 1. Connected Devices */}
        <div
          onClick={() => onNavigate('RADAR')}
          className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#62BFCB] mb-2">
            <Radio className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <ArrowUpRight className="w-4 h-4 text-[#6686A8] opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <p className="text-2xl font-black text-[#34465D]">{connectedPeers.length}</p>
          <p className="text-[11px] font-bold text-[#6686A8] uppercase tracking-wider">Nearby Peers</p>
        </div>

        {/* 2. Active SOS Alerts */}
        <div
          onClick={() => onNavigate('SOS')}
          className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#DC4545] mb-2">
            <ShieldAlert className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="w-2 h-2 rounded-full bg-[#DC4545] animate-ping" />
          </div>
          <p className="text-2xl font-black text-[#DC4545]">{activeSOSList.length}</p>
          <p className="text-[11px] font-bold text-[#6686A8] uppercase tracking-wider">Active SOS</p>
        </div>

        {/* 3. Network Health */}
        <div
          onClick={() => onNavigate('CONNECTIONS')}
          className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#239B62] mb-2">
            <Wifi className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EAF0F6] text-[#34465D]">P2P</span>
          </div>
          <p className="text-lg font-extrabold text-[#34465D] truncate">{networkHealth}</p>
          <p className="text-[11px] font-bold text-[#6686A8] uppercase tracking-wider">Mesh Health</p>
        </div>

        {/* 4. Safety Status */}
        <div
          onClick={() => onNavigate('SAFETY')}
          className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#239B62] mb-2">
            <HeartPulse className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-sm font-black text-[#239B62] truncate mt-1">{profile.safetyStatus}</p>
          <p className="text-[11px] font-bold text-[#6686A8] uppercase tracking-wider">My Status</p>
        </div>

        {/* 5. Queued Messages */}
        <div
          onClick={() => onNavigate('MESSAGES')}
          className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[#D99A32] mb-2">
            <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-2xl font-black text-[#34465D]">{queuedPacketsCount}</p>
          <p className="text-[11px] font-bold text-[#6686A8] uppercase tracking-wider">Store-Forward</p>
        </div>

        {/* 6. Last Sync */}
        <div className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm">
          <div className="flex items-center justify-between text-[#6686A8] mb-2">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold text-[#34465D] truncate mt-1">Live Reactive</p>
          <p className="text-[11px] font-bold text-[#6686A8] uppercase tracking-wider">Zero Lag Sync</p>
        </div>
      </div>

      {/* Main Grid: Interactive Radar Preview + Live Mesh Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Network Radar & Map Gateway */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-[#62BFCB] animate-pulse" />
                <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
                  Nearby Peer Nodes in Range
                </h3>
              </div>
              <button
                onClick={() => onNavigate('RADAR')}
                className="text-xs font-bold text-[#62BFCB] hover:text-[#34465D] flex items-center gap-1"
              >
                <span>Full Radar View</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Peer Nodes Table */}
            <div className="space-y-2">
              {peers.map((peer) => (
                <div
                  key={peer.id}
                  onClick={() => openModal('DEVICE_CONNECTED', peer)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#F4F5F3] hover:bg-[#EAF0F6] border border-[#E5E9ED] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        peer.status === 'CONNECTED' ? 'bg-[#62BFCB] animate-ping' : 'bg-[#D3DAE2]'
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold text-[#34465D]">{peer.name}</p>
                      <p className="text-[10px] text-[#6686A8] font-mono">{peer.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#34465D] border border-[#D3DAE2]">
                        {peer.connectionType.replace('_SIM', '')}
                      </span>
                      <p className="text-[10px] text-[#6686A8] mt-0.5">{peer.rssi} dBm</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded-lg ${
                        peer.status === 'CONNECTED'
                          ? 'bg-[#E8F5E9] text-[#239B62]'
                          : 'bg-[#FFF8E1] text-[#D99A32]'
                      }`}
                    >
                      {peer.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* India Intelligence Map shortcut card */}
            <div
              onClick={() => onNavigate('INDIA_MAP')}
              className="p-4 rounded-2xl bg-gradient-to-r from-[#E0F7FA] via-[#EAF0F6] to-[#F4F5F3] border-2 border-[#62BFCB]/50 flex items-center justify-between cursor-pointer hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#34465D] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
                  <span className="text-lg">🇮🇳</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-xs text-[#34465D]">Real-Time India Intelligence Map</h4>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#239B62] text-white">NDMA / IMD</span>
                  </div>
                  <p className="text-[11px] text-[#6686A8]">
                    Explore live alerts across 36 Indian states & union territories
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#34465D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>

            {/* Map shortcut card */}
            <div
              onClick={() => onNavigate('MAP')}
              className="p-4 rounded-2xl bg-gradient-to-r from-[#EAF0F6] to-[#F4F5F3] border border-[#6686A8]/30 flex items-center justify-between cursor-pointer hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#34465D] text-white flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-[#62BFCB]" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[#34465D]">Emergency Rescue Map</h4>
                  <p className="text-[11px] text-[#6686A8]">
                    Inspect 6 active shelters, road hazards, and flood points
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#34465D]" />
            </div>
          </div>
        </div>

        {/* Right Column: Live Mesh Activity Feed */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm flex flex-col h-[520px]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9ED]">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#239B62]" />
                <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
                  Live Mesh Activity Feed
                </h3>
              </div>
              <span className="text-[10px] font-bold text-[#6686A8] bg-[#F4F5F3] px-2 py-0.5 rounded-full">
                Real Events
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pt-3 pr-1">
              {activityLogs.map((log) => {
                const getBadge = () => {
                  switch (log.severity) {
                    case 'DANGER':
                      return 'border-l-4 border-l-[#DC4545] bg-[#FFEBEE]/50';
                    case 'SAFE':
                      return 'border-l-4 border-l-[#239B62] bg-[#E8F5E9]/50';
                    case 'WARNING':
                      return 'border-l-4 border-l-[#D99A32] bg-[#FFF8E1]/50';
                    case 'NETWORK':
                      return 'border-l-4 border-l-[#62BFCB] bg-[#E0F7FA]/50';
                    default:
                      return 'border-l-4 border-l-[#6686A8] bg-[#F4F5F3]/50';
                  }
                };

                return (
                  <div
                    key={log.id}
                    className={`p-3 rounded-xl border border-[#E5E9ED] ${getBadge()} transition-all`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-xs text-[#34465D]">{log.title}</p>
                      <span className="text-[10px] text-[#6686A8]">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6686A8] mt-1 leading-snug">{log.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
