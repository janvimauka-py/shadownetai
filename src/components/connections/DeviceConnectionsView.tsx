import React, { useState } from 'react';
import { 
  Wifi, 
  WifiOff, 
  Radio, 
  Share2, 
  QrCode, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  ArrowRight,
  ShieldCheck,
  Terminal
} from 'lucide-react';
import { useMesh } from '../../context/MeshContext';
import { useModal } from '../../context/ModalContext';
import { webrtcManager } from '../../services/webrtcService';

export const DeviceConnectionsView: React.FC = () => {
  const { peers, disconnectPeer, reconnectPeer, broadcastDiscovery } = useMesh();
  const { openModal, showToast } = useModal();

  // WebRTC Manual SDP State
  const [offerSDP, setOfferSDP] = useState('');
  const [answerSDP, setAnswerSDP] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleCreateOffer = async () => {
    setIsGenerating(true);
    try {
      const offer = await webrtcManager.createOffer();
      setOfferSDP(offer);
      showToast({ title: 'WebRTC Offer Generated', description: 'Copy or display QR to peer device.', type: 'SAFE' });
    } catch (e: any) {
      showToast({ title: 'Offer Failed', description: e.message, type: 'DANGER' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAcceptOffer = async () => {
    if (!offerSDP) return;
    try {
      const answer = await webrtcManager.acceptOfferAndGenerateAnswer(offerSDP);
      setAnswerSDP(answer);
      showToast({ title: 'WebRTC Answer Created', description: 'Paste answer into the offering device.', type: 'SAFE' });
    } catch (e: any) {
      showToast({ title: 'Answer Failed', description: e.message, type: 'DANGER' });
    }
  };

  const handleAcceptAnswer = async () => {
    if (!answerSDP) return;
    try {
      await webrtcManager.acceptAnswer(answerSDP);
      showToast({ title: 'WebRTC Link Established!', description: 'P2P DataChannel connected.', type: 'SAFE' });
    } catch (e: any) {
      showToast({ title: 'Connection Failed', description: e.message, type: 'DANGER' });
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Device Connection Manager
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Decentralized radio layer: WebRTC DataChannels, Same-Origin Cross-Tab Bus, and Android Companion BLE Bridge.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openModal('QR_PAIRING')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#EAF0F6] text-[#34465D] hover:bg-[#DCE7F2] border border-[#62BFCB]/40 flex items-center gap-1.5 transition-colors"
          >
            <QrCode className="w-4 h-4 text-[#62BFCB]" />
            <span>Scan / Show QR Code</span>
          </button>
          <button
            onClick={broadcastDiscovery}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] flex items-center gap-1.5 transition-all shadow-sm"
          >
            <RefreshCw className="w-4 h-4 text-[#62BFCB]" />
            <span>Broadcast Discovery Beacon</span>
          </button>
        </div>
      </div>

      {/* Discovered & Active Peers List */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
          Mesh Peer Registry ({peers.length} Nodes)
        </h3>

        <div className="space-y-3">
          {peers.map((peer) => {
            const isConnected = peer.status === 'CONNECTED';

            return (
              <div
                key={peer.id}
                className="p-4 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isConnected ? 'bg-[#62BFCB] text-white shadow-md' : 'bg-[#D3DAE2] text-[#6686A8]'
                    }`}
                  >
                    <Radio className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-[#34465D]">{peer.name}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-[#6686A8] border border-[#D3DAE2]">
                        {peer.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isConnected ? 'bg-[#E8F5E9] text-[#239B62]' : 'bg-[#FFF8E1] text-[#D99A32]'
                        }`}
                      >
                        {peer.status}
                      </span>
                    </div>

                    <p className="text-xs text-[#6686A8] mt-1">
                      Transport: <b className="text-[#34465D]">{peer.connectionType}</b> • Signal: <b className="text-[#62BFCB]">{peer.rssi} dBm</b> • Relayed: {peer.messagesForwarded} pkts
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isConnected ? (
                    <button
                      onClick={() => disconnectPeer(peer.id)}
                      className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-white text-[#DC4545] border border-[#DC4545]/30 hover:bg-[#FFEBEE] transition-colors"
                    >
                      Disconnect Link
                    </button>
                  ) : (
                    <button
                      onClick={() => reconnectPeer(peer.id)}
                      className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-[#239B62] text-white hover:bg-[#1B5E20] transition-colors"
                    >
                      Re-Establish Link
                    </button>
                  )}
                  <button
                    onClick={() => openModal('DEVICE_CONNECTED', peer)}
                    className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-[#EAF0F6] text-[#34465D] hover:bg-[#DCE7F2] transition-colors"
                  >
                    Diagnostics
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual WebRTC SDP Signaling Console for Direct Browser-to-Browser Pairing */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-[#62BFCB]" />
          <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
            Manual WebRTC SDP Signaling Console
          </h3>
        </div>
        <p className="text-xs text-[#6686A8]">
          Pair two separate browser windows or physical laptops without any central signaling server by exchanging SDP descriptions:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span>Local Offer SDP</span>
              <button
                onClick={handleCreateOffer}
                disabled={isGenerating}
                className="text-[11px] text-[#62BFCB] hover:underline"
              >
                {isGenerating ? 'Generating...' : 'Generate New Offer'}
              </button>
            </div>
            <textarea
              value={offerSDP}
              onChange={(e) => setOfferSDP(e.target.value)}
              placeholder="Click 'Generate New Offer' or paste incoming Offer from Peer..."
              className="w-full p-2.5 rounded-xl border border-[#E5E9ED] font-mono text-[10px] h-24 focus:outline-none"
            />
            <button
              onClick={handleAcceptOffer}
              className="w-full py-2 rounded-xl bg-[#34465D] text-white font-bold text-xs hover:bg-[#233142]"
            >
              Accept Offer & Generate Answer
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span>Remote Answer SDP</span>
              <button
                onClick={handleAcceptAnswer}
                className="text-[11px] text-[#239B62] hover:underline"
              >
                Connect DataChannel
              </button>
            </div>
            <textarea
              value={answerSDP}
              onChange={(e) => setAnswerSDP(e.target.value)}
              placeholder="Paste Answer returned by peer device..."
              className="w-full p-2.5 rounded-xl border border-[#E5E9ED] font-mono text-[10px] h-24 focus:outline-none"
            />
            <button
              onClick={handleAcceptAnswer}
              className="w-full py-2 rounded-xl bg-[#239B62] text-white font-bold text-xs hover:bg-[#1B5E20]"
            >
              Complete WebRTC Peer Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
