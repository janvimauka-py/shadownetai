import React, { useState } from 'react';
import { 
  FlaskConical, 
  ArrowRight, 
  Play, 
  RotateCcw, 
  Wifi, 
  WifiOff, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Layers, 
  Cpu, 
  Radio,
  FileCode
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';

export const NetworkLabView: React.FC = () => {
  const { showToast } = useModal();

  // Mode: SIMULATION vs REAL_PEER
  const [labMode, setLabMode] = useState<'SIMULATION' | 'REAL_PEER'>('SIMULATION');

  // Node states
  const [nodeBConnected, setNodeBConnected] = useState(true);
  const [packetState, setPacketState] = useState<{
    id: string;
    step: number; // 0: Idle, 1: At Node A, 2: At Node B, 3: At Node C
    status: 'QUEUED' | 'IN_TRANSIT' | 'RELAYED' | 'DELIVERED' | 'STALLED';
    log: string[];
    payload: any;
  }>({
    id: 'PKT-DEMO-9910',
    step: 0,
    status: 'QUEUED',
    log: ['Network Lab initialized. Click "Send Test Message" to observe multi-hop routing.'],
    payload: {
      type: 'SOS_RELIEF_REQUEST',
      origin: 'DEVICE-A (Survivor)',
      target: 'DEVICE-C (Rescue Unit)',
      ttl: 5,
      content: 'Critical insulin supply needed at shelter gate.'
    }
  });

  const [isSimulating, setIsSimulating] = useState(false);

  // Runs the step-by-step 3-device packet hop demonstration
  const runTestPacket = () => {
    setIsSimulating(true);
    setPacketState({
      id: `PKT-${Date.now().toString(36).substring(3, 7).toUpperCase()}`,
      step: 1,
      status: 'IN_TRANSIT',
      log: [
        `[T+0ms] DEVICE A creates encrypted packet with Max Hops = 5`,
        `[T+50ms] DEVICE A queries local routing table: DEVICE C is out of direct RF range.`
      ],
      payload: {
        type: 'SOS_RELIEF_REQUEST',
        origin: 'DEVICE-A (Survivor)',
        target: 'DEVICE-C (Rescue Unit)',
        ttl: 5,
        content: 'Critical insulin supply needed at shelter gate.'
      }
    });

    // Step 2: Traveling to Node B
    setTimeout(() => {
      if (!nodeBConnected) {
        // Link broken! Store-and-forward queueing!
        setPacketState((prev) => ({
          ...prev,
          step: 1,
          status: 'STALLED',
          log: [
            ...prev.log,
            `[T+400ms] Packet transmission failed: DEVICE B is offline or unreachable.`,
            `[STORE-AND-FORWARD] Packet saved in DEVICE A local IndexedDB queue. Waiting for peer reconnection.`
          ]
        }));
        setIsSimulating(false);
        showToast({
          title: 'Store-and-Forward Active',
          description: 'DEVICE B is disconnected. Packet held safely in local memory queue.',
          type: 'WARNING'
        });
        return;
      }

      setPacketState((prev) => ({
        ...prev,
        step: 2,
        status: 'RELAYED',
        log: [
          ...prev.log,
          `[T+400ms] DEVICE B receives packet via WebRTC DataChannel.`,
          `[T+420ms] DEVICE B performs duplicate check (ID: ${prev.id}): NOT SEEN BEFORE.`,
          `[T+450ms] DEVICE B appends self to relayPath: [DEVICE-A → DEVICE-B], increments hopCount (2/5).`,
          `[T+500ms] DEVICE B relays packet forward to DEVICE C.`
        ]
      }));

      // Step 3: Delivered to Node C
      setTimeout(() => {
        setPacketState((prev) => ({
          ...prev,
          step: 3,
          status: 'DELIVERED',
          log: [
            ...prev.log,
            `[T+950ms] DEVICE C receives packet! Verified digital signature.`,
            `[T+980ms] Destination matches DEVICE C (*). Status updated: DELIVERED.`,
            `[T+1000ms] Acknowledgment beacon dispatched back to mesh.`
          ]
        }));
        setIsSimulating(false);
        showToast({
          title: 'Multi-Hop Packet Delivered!',
          description: 'Successfully reached DEVICE C via DEVICE B relay.',
          type: 'SAFE'
        });
      }, 900);
    }, 800);
  };

  const handleReconnectNodeB = () => {
    setNodeBConnected(true);
    showToast({ title: 'Device B Reconnected', description: 'Link re-established. Flushing queued packets.', type: 'SAFE' });
    if (packetState.status === 'STALLED') {
      setTimeout(() => runTestPacket(), 500);
    }
  };

  const handleDisconnectNodeB = () => {
    setNodeBConnected(false);
    showToast({ title: 'Device B Disconnected', description: 'Simulated link rupture / power loss.', type: 'DANGER' });
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F7FA] text-[#006064] text-xs font-bold mb-1 border border-[#62BFCB]/40">
            <FlaskConical className="w-3.5 h-3.5 text-[#62BFCB]" />
            <span>ACADEMIC EVALUATION & LAB PRESENTATION MODULE</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Network Lab – Live 3-Device Demonstration
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Interactive visualization of Store-and-Forward multi-hop routing across Device A → Device B → Device C.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm">
          <button
            onClick={() => setLabMode('SIMULATION')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              labMode === 'SIMULATION' ? 'bg-[#34465D] text-white' : 'text-[#6686A8]'
            }`}
          >
            Virtual Lab Simulation
          </button>
          <button
            onClick={() => setLabMode('REAL_PEER')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              labMode === 'REAL_PEER' ? 'bg-[#34465D] text-white' : 'text-[#6686A8]'
            }`}
          >
            Real WebRTC Multi-Tab Mode
          </button>
        </div>
      </div>

      {/* Interactive 3-Device Visual Canvas */}
      <div className="p-8 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center relative">
          {/* DEVICE A */}
          <div
            className={`p-6 rounded-2xl border-2 transition-all ${
              packetState.step === 1
                ? 'border-[#62BFCB] bg-[#E0F7FA]/40 shadow-glow-cyan'
                : 'border-[#E5E9ED] bg-[#F4F5F3]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#34465D] text-white">
                DEVICE A
              </span>
              <span className="text-xs font-bold text-[#239B62] flex items-center gap-1">
                <Radio className="w-3.5 h-3.5" /> Online
              </span>
            </div>
            <h3 className="font-extrabold text-base text-[#34465D]">Survivor Terminal</h3>
            <p className="text-xs text-[#6686A8] mt-1">
              Role: Message Originator. Direct link to Device C is blocked by mountain/flood terrain.
            </p>
            <div className="mt-4 p-2.5 rounded-xl bg-white border border-[#E5E9ED] text-[11px] font-mono">
              <p>ID: NODE-ALPHA-01</p>
              <p>Max Hops: 5</p>
            </div>
          </div>

          {/* DEVICE B (INTERMEDIATE HOP) */}
          <div
            className={`p-6 rounded-2xl border-2 transition-all ${
              !nodeBConnected
                ? 'border-[#DC4545] bg-[#FFEBEE]/40 opacity-75'
                : packetState.step === 2
                ? 'border-[#D99A32] bg-[#FFF8E1]/40 shadow-lg'
                : 'border-[#E5E9ED] bg-[#F4F5F3]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#D99A32] text-white">
                DEVICE B (RELAY HOP)
              </span>
              <span
                className={`text-xs font-bold flex items-center gap-1 ${
                  nodeBConnected ? 'text-[#239B62]' : 'text-[#DC4545]'
                }`}
              >
                {nodeBConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {nodeBConnected ? 'Relaying' : 'DISCONNECTED'}
              </span>
            </div>
            <h3 className="font-extrabold text-base text-[#34465D]">Community Bridge Node</h3>
            <p className="text-xs text-[#6686A8] mt-1">
              Role: Relay Hop. Inspects TTL, verifies duplicate cache, appends relay signature.
            </p>
            <div className="mt-4 p-2.5 rounded-xl bg-white border border-[#E5E9ED] text-[11px] font-mono">
              <p>ID: NODE-BETA-02</p>
              <p>Link: {nodeBConnected ? 'Active Peer-to-Peer' : 'Severed / Depleted'}</p>
            </div>
          </div>

          {/* DEVICE C (DESTINATION) */}
          <div
            className={`p-6 rounded-2xl border-2 transition-all ${
              packetState.step === 3
                ? 'border-[#239B62] bg-[#E8F5E9]/50 shadow-glow-safe'
                : 'border-[#E5E9ED] bg-[#F4F5F3]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#239B62] text-white">
                DEVICE C (DESTINATION)
              </span>
              <span className="text-xs font-bold text-[#239B62] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Responder Online
              </span>
            </div>
            <h3 className="font-extrabold text-base text-[#34465D]">SDRF Rescue Unit</h3>
            <p className="text-xs text-[#6686A8] mt-1">
              Role: Final Destination. Decrypts medical payload, dispatches responder team.
            </p>
            <div className="mt-4 p-2.5 rounded-xl bg-white border border-[#E5E9ED] text-[11px] font-mono">
              <p>ID: NODE-GAMMA-03</p>
              <p>Delivery: {packetState.status}</p>
            </div>
          </div>
        </div>

        {/* Interactive Lab Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={runTestPacket}
              disabled={isSimulating}
              className="px-5 py-2.5 rounded-xl bg-[#34465D] text-white font-bold text-xs hover:bg-[#233142] flex items-center gap-2 shadow-sm disabled:opacity-40"
            >
              <Play className="w-4 h-4 text-[#62BFCB]" />
              <span>{isSimulating ? 'Simulating Hop...' : 'Send Test Emergency Packet (A → B → C)'}</span>
            </button>

            {nodeBConnected ? (
              <button
                onClick={handleDisconnectNodeB}
                className="px-4 py-2.5 rounded-xl bg-white text-[#DC4545] border border-[#DC4545]/40 font-bold text-xs hover:bg-[#FFEBEE] transition-colors"
              >
                Disconnect Device B (Simulate Link Break)
              </button>
            ) : (
              <button
                onClick={handleReconnectNodeB}
                className="px-4 py-2.5 rounded-xl bg-[#239B62] text-white font-bold text-xs hover:bg-[#1B5E20] transition-colors"
              >
                Reconnect Device B (Flush Queued Packet)
              </button>
            )}
          </div>

          <button
            onClick={() => {
              setPacketState({
                id: 'PKT-DEMO-9910',
                step: 0,
                status: 'QUEUED',
                log: ['Demonstration reset. Ready for new packet injection.'],
                payload: packetState.payload
              });
            }}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-[#6686A8] hover:text-[#34465D] flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Packet Inspection Terminal & Real-Time Log Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Real-time Hop Execution Log (7 Columns) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#233142] text-white font-mono text-xs space-y-3 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#62BFCB] animate-pulse" />
              <span className="font-bold text-[#62BFCB]">Mesh Execution Console</span>
            </div>
            <span className="text-[10px] text-white/60">Hop TTL: 5 Hops Max</span>
          </div>

          <div className="space-y-1.5 h-48 overflow-y-auto pr-2 text-[11px] leading-relaxed">
            {packetState.log.map((line, idx) => (
              <div key={idx} className="text-white/90">
                {line.includes('DELIVERED') ? (
                  <span className="text-[#239B62] font-bold">{line}</span>
                ) : line.includes('failed') || line.includes('STORE-AND-FORWARD') ? (
                  <span className="text-[#D99A32] font-bold">{line}</span>
                ) : (
                  line
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Packet Payload Structure Inspector (5 Columns) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E9ED]">
            <h4 className="font-bold text-xs text-[#34465D] uppercase tracking-wider">
              Packet Structure Inspector
            </h4>
            <span className="text-[10px] font-mono text-[#6686A8]">ID: {packetState.id}</span>
          </div>

          <pre className="p-3 bg-[#F4F5F3] rounded-2xl text-[10px] font-mono text-[#34465D] overflow-x-auto leading-relaxed border border-[#E5E9ED]">
{JSON.stringify(
  {
    packetId: packetState.id,
    type: 'EMERGENCY_SOS',
    source: 'DEVICE-A',
    destination: 'DEVICE-C',
    hopCount: packetState.step === 3 ? 2 : packetState.step === 2 ? 1 : 0,
    relayPath:
      packetState.step === 3
        ? ['DEVICE-A', 'DEVICE-B', 'DEVICE-C']
        : packetState.step === 2
        ? ['DEVICE-A', 'DEVICE-B']
        : ['DEVICE-A'],
    status: packetState.status,
    encrypted: true,
    signature: 'P256-ECDSA-VALID'
  },
  null,
  2
)}
          </pre>
        </div>
      </div>
    </div>
  );
};
