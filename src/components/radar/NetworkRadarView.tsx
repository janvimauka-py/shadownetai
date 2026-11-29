import React, { useState } from 'react';
import { 
  Radar, 
  Radio, 
  Wifi, 
  Battery, 
  Activity, 
  RefreshCw, 
  Share2, 
  ShieldAlert, 
  HeartPulse, 
  Layers,
  ArrowRight
} from 'lucide-react';
import { useMesh } from '../../context/MeshContext';
import { useModal } from '../../context/ModalContext';
import { PeerNode } from '../../types';

export const NetworkRadarView: React.FC = () => {
  const { peers, broadcastDiscovery } = useMesh();
  const { openModal } = useModal();
  const [selectedPeer, setSelectedPeer] = useState<PeerNode | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleManualScan = () => {
    setIsScanning(true);
    broadcastDiscovery();
    setTimeout(() => setIsScanning(false), 2000);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Peer Discovery & Network Radar
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Real-time electromagnetic and radio proximity scanner for adjacent WebRTC, BLE, and Wi-Fi Direct nodes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openModal('QR_PAIRING')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#EAF0F6] text-[#34465D] hover:bg-[#DCE7F2] border border-[#62BFCB]/40 flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#62BFCB]" />
            <span>Generate Pairing QR</span>
          </button>
          <button
            onClick={handleManualScan}
            disabled={isScanning}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] flex items-center gap-1.5 transition-all shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 text-[#62BFCB] ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Pinging Mesh...' : 'Scan Frequencies'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Radar Circular Visualizer (7 Columns) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E9ED] p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden min-h-[500px]">
          {/* Subtle radar background rings */}
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full border-2 border-[#E5E9ED] flex items-center justify-center">
            {/* Range Rings */}
            <div className="absolute inset-8 rounded-full border border-[#E5E9ED] border-dashed" />
            <div className="absolute inset-20 rounded-full border border-[#D3DAE2]" />
            <div className="absolute inset-32 rounded-full border border-[#E5E9ED] border-dashed" />

            {/* Crosshairs */}
            <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-[#E5E9ED]" />
            <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-[#E5E9ED]" />

            {/* Sweeping Radar Needle Line */}
            <div className="absolute inset-0 rounded-full animate-radar-sweep pointer-events-none">
              <div
                className="w-1/2 h-1/2 origin-bottom-right"
                style={{
                  background: 'linear-gradient(45deg, rgba(98, 191, 203, 0.35) 0%, rgba(98, 191, 203, 0) 70%)',
                  clipPath: 'polygon(0 0, 100% 100%, 0 100%)'
                }}
              />
            </div>

            {/* Center Local Node */}
            <div className="w-8 h-8 rounded-full bg-[#34465D] border-2 border-white text-white flex items-center justify-center shadow-md z-20">
              <Radio className="w-4 h-4 text-[#62BFCB]" />
            </div>

            {/* Render Peer Nodes around radar */}
            {peers.map((peer, idx) => {
              // Deterministic angle & distance based on peer RSSI
              const angle = (idx * (360 / peers.length) + 35) * (Math.PI / 180);
              const normDistance = Math.min(Math.max((Math.abs(peer.rssi) - 30) / 60, 0.25), 0.85);
              const radius = 150 * normDistance;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              const isConnected = peer.status === 'CONNECTED';

              return (
                <button
                  key={peer.id}
                  onClick={() => setSelectedPeer(peer)}
                  style={{
                    transform: `translate(${x}px, ${y}px)`
                  }}
                  className={`absolute z-20 group transition-transform hover:scale-125 focus:outline-none`}
                  title={`${peer.name} (${peer.rssi} dBm)`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shadow-md ${
                      isConnected
                        ? 'bg-[#62BFCB] text-white ring-4 ring-[#62BFCB]/20 animate-pulse'
                        : 'bg-[#D99A32] text-white ring-2 ring-[#D99A32]/20'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                  </div>

                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded bg-white text-[9px] font-bold text-[#34465D] border border-[#D3DAE2] shadow-sm pointer-events-none">
                    {peer.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Distance Scale Legend */}
          <div className="flex items-center gap-6 mt-6 text-[11px] text-[#6686A8] font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#62BFCB]" /> Connected Peer
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D99A32]" /> Available / Out of Range
            </span>
            <span>Range: 200m Mesh Cell</span>
          </div>
        </div>

        {/* Selected Peer Inspector Details (5 Columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
                Peer Diagnostics Inspector
              </h3>
              <span className="text-[10px] font-bold text-[#62BFCB] bg-[#E0F7FA] px-2 py-0.5 rounded-full">
                Telemetry
              </span>
            </div>

            {selectedPeer ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-base text-[#34465D]">{selectedPeer.name}</h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedPeer.status === 'CONNECTED'
                          ? 'bg-[#E8F5E9] text-[#239B62]'
                          : 'bg-[#FFF8E1] text-[#D99A32]'
                      }`}
                    >
                      {selectedPeer.status}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#6686A8]">{selectedPeer.id}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-[#E5E9ED]">
                    <p className="text-[#6686A8]">Signal Strength</p>
                    <p className="text-base font-black text-[#62BFCB]">{selectedPeer.rssi} dBm</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#E5E9ED]">
                    <p className="text-[#6686A8]">Battery Level</p>
                    <p className="text-base font-black text-[#239B62] flex items-center gap-1">
                      <Battery className="w-4 h-4" /> {selectedPeer.batteryLevel}%
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#E5E9ED]">
                    <p className="text-[#6686A8]">Transport Link</p>
                    <p className="text-xs font-bold text-[#34465D] mt-1">{selectedPeer.connectionType}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#E5E9ED]">
                    <p className="text-[#6686A8]">Packets Forwarded</p>
                    <p className="text-base font-black text-[#34465D]">{selectedPeer.messagesForwarded}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-[#6686A8] uppercase mb-1.5">
                    Node Capabilities
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPeer.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="px-2.5 py-1 rounded-lg bg-[#EAF0F6] text-[#34465D] text-[10px] font-bold border border-[#D3DAE2]"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => openModal('DEVICE_CONNECTED', selectedPeer)}
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-[#34465D] text-white hover:bg-[#233142] transition-colors"
                  >
                    Open Diagnostic Console
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-[#6686A8] text-xs space-y-2">
                <Radio className="w-8 h-8 mx-auto text-[#D3DAE2]" />
                <p>Click any node on the radar sweep to inspect real-time RF diagnostics, battery, and relay capacity.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
