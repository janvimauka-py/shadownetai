import React, { useState } from 'react';
import { 
  X, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Radio, 
  MapPin, 
  Sparkles, 
  Share2, 
  QrCode, 
  Wifi, 
  WifiOff, 
  Lock, 
  Send, 
  Layers, 
  HardDriveDownload, 
  Info, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import { useAlerts } from '../../context/AlertsContext';
import { useAuth } from '../../context/AuthContext';
import { useMesh } from '../../context/MeshContext';
import { EmergencyCategory, TriagePriority } from '../../types';
import { LocationService } from '../../services/locationService';
import { GeminiService } from '../../services/geminiService';
import { QRCodeSVG } from 'qrcode.react';

export const AllModals: React.FC = () => {
  const { activeModal, modalData, closeModal, showToast, openModal } = useModal();
  const { triggerSOS, resolveSOS, cancelSOS, addSafeZone, verifyZone } = useAlerts();
  const { profile, updateSafetyStatus, updateProfile, logout } = useAuth();
  const { reconnectPeer, disconnectPeer } = useMesh();

  // SOS Form State
  const [sosCategory, setSosCategory] = useState<EmergencyCategory>('GENERAL');
  const [sosPriority, setSosPriority] = useState<TriagePriority>('CRITICAL');
  const [sosMessage, setSosMessage] = useState('');
  const [shareGPS, setShareGPS] = useState(true);
  const [isSubmittingSOS, setIsSubmittingSOS] = useState(false);

  // AI Assistant Chat state in Modal
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiChatLog, setAiChatLog] = useState<{ role: 'user' | 'assistant'; text: string; isOffline?: boolean }[]>([
    {
      role: 'assistant',
      text: 'Hello, I am SHADOW AI. I provide emergency triage protocols, translation, and disaster guidance even without internet. How can I assist your safety?',
      isOffline: true
    }
  ]);
  const [isAILoading, setIsAILoading] = useState(false);

  // New Safe/Danger Report state
  const [reportName, setReportName] = useState('');
  const [reportType, setReportType] = useState<'SHELTER' | 'HOSPITAL' | 'SAFE_HIGH_GROUND'>('SHELTER');
  const [reportCategory, setReportCategory] = useState<'SAFE' | 'DANGER' | 'WARNING'>('SAFE');
  const [reportDesc, setReportDesc] = useState('');

  if (!activeModal) return null;

  const handleSOSSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingSOS(true);

    let coords;
    if (shareGPS) {
      const loc = await LocationService.getCurrentLocation();
      coords = loc.coords;
    }

    const created = await triggerSOS(sosCategory, sosMessage, coords, sosPriority);
    setIsSubmittingSOS(false);
    closeModal();

    showToast({
      title: `EMERGENCY SOS BROADCASTED [${created.id}]`,
      description: 'Your distress beacon is flooding adjacent peer devices via mesh relay.',
      type: 'DANGER',
      duration: 6000
    });
  };

  const handleAISend = async () => {
    if (!aiPrompt.trim()) return;
    const userMsg = aiPrompt.trim();
    setAiPrompt('');
    setAiChatLog((prev) => [...prev, { role: 'user', text: userMsg }]);
    setIsAILoading(true);

    try {
      const resp = await GeminiService.askEmergencyAssistant(userMsg);
      setAiChatLog((prev) => [
        ...prev,
        { role: 'assistant', text: resp.text, isOffline: resp.isOffline }
      ]);
    } catch {
      setAiChatLog((prev) => [
        ...prev,
        { role: 'assistant', text: 'Error connecting to triage engine. Please repeat query.', isOffline: true }
      ]);
    } finally {
      setIsAILoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#34465D]/60 backdrop-blur-xl animate-in fade-in duration-300">
      <div
        className={`relative w-full max-w-lg bg-white/95 backdrop-blur-2xl rounded-3xl overflow-hidden max-h-[92vh] flex flex-col transition-all duration-300 transform scale-100 animate-in zoom-in-95 ${
          activeModal.includes('SOS')
            ? 'border-2 border-[#DC4545] shadow-glow-danger ring-8 ring-[#DC4545]/15'
            : activeModal.includes('SAFE')
            ? 'border-2 border-[#239B62] shadow-glow-safe ring-8 ring-[#239B62]/15'
            : activeModal.includes('AI')
            ? 'border-2 border-[#62BFCB] shadow-glow-cyan ring-8 ring-[#62BFCB]/15'
            : 'border border-[#E5E9ED] shadow-2xl ring-4 ring-[#34465D]/5'
        }`}
      >
        {/* Modal Top Pulsing Status Indicator */}
        {activeModal.includes('SOS') && (
          <div className="bg-[#DC4545] text-white px-4 py-1.5 text-[10px] font-black uppercase tracking-widest flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              EMERGENCY BROADCAST PROTOCOL ENGAGED
            </span>
            <span className="font-mono">P-256 ECDSA ENCRYPTED</span>
          </div>
        )}

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E9ED] bg-[#F4F5F3]/70">
          <div className="flex items-center gap-2">
            {activeModal.includes('SOS') && <ShieldAlert className="w-5 h-5 text-[#DC4545]" />}
            {activeModal.includes('SAFE') && <CheckCircle2 className="w-5 h-5 text-[#239B62]" />}
            {activeModal.includes('DANGER') && <AlertTriangle className="w-5 h-5 text-[#DC4545]" />}
            {activeModal.includes('AI') && <Sparkles className="w-5 h-5 text-[#62BFCB]" />}
            {activeModal.includes('DEVICE') && <Radio className="w-5 h-5 text-[#62BFCB]" />}
            {activeModal.includes('MAP') && <Layers className="w-5 h-5 text-[#6686A8]" />}
            
            <h3 className="font-bold text-[#34465D] text-base">
              {activeModal === 'SOS_CONFIRM' && 'BROADCAST EMERGENCY SOS'}
              {activeModal === 'SOS_RECEIVED' && 'EMERGENCY ALERT RECEIVED'}
              {activeModal === 'SOS_DETAILS' && 'EMERGENCY SOS DETAILS'}
              {activeModal === 'DEVICE_CONNECTED' && 'NEW MESH PEER CONNECTED'}
              {activeModal === 'DEVICE_DISCONNECTED' && 'PEER LINK DISCONNECTED'}
              {activeModal === 'QR_PAIRING' && 'EMERGENCY QR PAIRING & IDENTITY'}
              {activeModal === 'MESSAGE_DELIVERED' && 'PACKET DELIVERY CONFIRMATION'}
              {activeModal === 'MESSAGE_RELAYED' && 'MESH HOP RELAY INSPECTOR'}
              {activeModal === 'LOCATION_PERMISSION' && 'GEOLOCATION STATUS & PERMISSIONS'}
              {activeModal === 'AI_ASSISTANT' && 'SHADOW AI ASSISTANT'}
              {activeModal === 'SAFE_ZONE_DETAILS' && 'SAFE ZONE FACILITY DETAILS'}
              {activeModal === 'DANGER_ZONE_DETAILS' && 'HAZARD ZONE ADVISORY'}
              {activeModal === 'SAFETY_STATUS_UPDATE' && 'UPDATE CURRENT SAFETY STATUS'}
              {activeModal === 'EMERGENCY_REPORT_SUBMIT' && 'SUBMIT FIELD REPORT'}
              {activeModal === 'REPORT_VERIFICATION' && 'RESPONDER REPORT VERIFICATION'}
              {activeModal === 'OFFLINE_MAP_DOWNLOAD' && 'OFFLINE MAP DOWNLOAD'}
              {activeModal === 'NETWORK_DISCONNECTED' && 'CELLULAR INTERNET OFFLINE'}
              {activeModal === 'NETWORK_RECONNECTED' && 'NETWORK RESTORED'}
              {activeModal === 'PRIVACY_CONFIRMATION' && 'PRIVACY & DATA SHARING'}
              {activeModal === 'LOGOUT_CONFIRM' && 'RESET NODE IDENTITY'}
            </h3>
          </div>

          <button
            onClick={closeModal}
            className="p-1.5 rounded-full hover:bg-[#EAF0F6] text-[#6686A8] hover:text-[#34465D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-[#34465D]">
          {/* 1. SOS CONFIRMATION */}
          {activeModal === 'SOS_CONFIRM' && (
            <form onSubmit={handleSOSSubmit} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#FFEBEE] border border-[#DC4545]/30 text-[#B71C1C] flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Are you sure you want to broadcast an SOS alert?</p>
                  <p className="text-[11px] opacity-90 mt-1">
                    This will transmit an urgent high-priority distress signal across all reachable peer devices in the decentralized mesh.
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1.5 text-[#34465D]">Emergency Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['GENERAL', 'MEDICAL', 'TRAPPED', 'EVACUATION', 'MISSING_PERSON', 'OTHER'] as EmergencyCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSosCategory(cat)}
                      className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                        sosCategory === cat
                          ? 'border-[#DC4545] bg-[#DC4545] text-white shadow-sm'
                          : 'border-[#E5E9ED] bg-white text-[#34465D] hover:bg-[#F4F5F3]'
                      }`}
                    >
                      {cat.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1.5 text-[#34465D]">Optional Message / Situation Details</label>
                <textarea
                  value={sosMessage}
                  onChange={(e) => setSosMessage(e.target.value)}
                  placeholder="e.g. 3 people on roof, water rising, 1 elderly needing oxygen..."
                  className="w-full p-3 rounded-xl border border-[#E5E9ED] focus:border-[#DC4545] focus:outline-none min-h-[80px] text-xs"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED]">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#239B62]" />
                  <span className="font-medium">Attach GPS Coordinates</span>
                </div>
                <input
                  type="checkbox"
                  checked={shareGPS}
                  onChange={(e) => setShareGPS(e.target.checked)}
                  className="w-4 h-4 accent-[#DC4545] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D] hover:bg-[#DCE7F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingSOS}
                  className="px-5 py-2.5 rounded-xl font-bold bg-[#DC4545] text-white hover:bg-[#B71C1C] flex items-center gap-2 shadow-glow-danger"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>{isSubmittingSOS ? 'Broadcasting...' : 'TRANSMIT SOS NOW'}</span>
                </button>
              </div>
            </form>
          )}

          {/* 2. SOS DETAILS */}
          {activeModal === 'SOS_DETAILS' && modalData && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#FFEBEE] border border-[#DC4545]/40 text-[#B71C1C]">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm">{modalData.id}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#DC4545] text-white font-bold text-[10px]">
                    {modalData.status}
                  </span>
                </div>
                <p className="font-bold text-base mt-2">Category: {modalData.category}</p>
                <p className="text-xs mt-1">{modalData.message || 'No additional message provided.'}</p>
              </div>

              <div className="space-y-2 p-3 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED]">
                <div className="flex justify-between">
                  <span className="text-[#6686A8]">Reported By:</span>
                  <span className="font-bold">{modalData.creatorName} ({modalData.creatorId})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6686A8]">Timestamp:</span>
                  <span className="font-bold">{new Date(modalData.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6686A8]">Mesh Hop Relays:</span>
                  <span className="font-bold text-[#62BFCB]">{modalData.relayCount} hops</span>
                </div>
                {modalData.location && (
                  <div className="flex justify-between">
                    <span className="text-[#6686A8]">GPS Location:</span>
                    <span className="font-bold">{modalData.location.lat.toFixed(4)}, {modalData.location.lng.toFixed(4)}</span>
                  </div>
                )}
                {modalData.assignedTo && (
                  <div className="flex justify-between">
                    <span className="text-[#6686A8]">Assigned Responder:</span>
                    <span className="font-bold text-[#239B62]">{modalData.assignedTo}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                {modalData.status === 'ACTIVE' && (
                  <button
                    onClick={() => {
                      resolveSOS(modalData.id, 'Resolved via Emergency Console');
                      closeModal();
                      showToast({ title: 'SOS Alert Resolved', description: 'Marked safe and broadcasted to mesh.', type: 'SAFE' });
                    }}
                    className="px-4 py-2 rounded-xl font-bold bg-[#239B62] text-white hover:bg-[#1B5E20]"
                  >
                    Mark as Resolved / Rescued
                  </button>
                )}
                <button
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D]"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* 3. QR PAIRING & IDENTITY */}
          {activeModal === 'QR_PAIRING' && (
            <div className="space-y-4 text-center">
              <p className="text-xs text-[#6686A8]">
                Show this QR code to an adjacent device to establish direct WebRTC peer pairing or share emergency contact information.
              </p>

              <div className="p-4 bg-white rounded-2xl border-2 border-dashed border-[#62BFCB] inline-block shadow-sm">
                <QRCodeSVG
                  value={JSON.stringify({
                    id: profile.id,
                    name: profile.displayName,
                    safety: profile.safetyStatus,
                    role: profile.role,
                    meshChannel: 'shadow_mesh_channel'
                  })}
                  size={190}
                  level="M"
                />
              </div>

              <div className="text-left p-3 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-1 font-mono text-[11px]">
                <p><span className="text-[#6686A8]">Node ID:</span> {profile.id}</p>
                <p><span className="text-[#6686A8]">Status:</span> {profile.safetyStatus}</p>
                <p><span className="text-[#6686A8]">Emergency Role:</span> {profile.role}</p>
              </div>

              <div className="flex justify-center gap-2">
                <button
                  onClick={() => {
                    closeModal();
                    openModal('LOCATION_PERMISSION');
                  }}
                  className="px-4 py-2 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D]"
                >
                  Check GPS Radius
                </button>
                <button
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl font-bold bg-[#34465D] text-white"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* 4. AI ASSISTANT POPUP */}
          {activeModal === 'AI_ASSISTANT' && (
            <div className="flex flex-col h-[400px]">
              <div className="flex-1 overflow-y-auto space-y-3 p-1 pr-2">
                {aiChatLog.map((chat, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${chat.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                        chat.role === 'user'
                          ? 'bg-[#34465D] text-white rounded-br-none'
                          : 'bg-[#EAF0F6] text-[#34465D] rounded-bl-none border border-[#D3DAE2]'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{chat.text}</div>
                    </div>
                    {chat.isOffline && (
                      <span className="text-[10px] text-[#D99A32] font-semibold mt-0.5">
                        [Offline Triage Engine]
                      </span>
                    )}
                  </div>
                ))}
                {isAILoading && (
                  <div className="p-3 bg-[#EAF0F6] rounded-2xl rounded-bl-none text-xs text-[#6686A8] animate-pulse">
                    Analyzing emergency advisory...
                  </div>
                )}
              </div>

              {/* Suggestions */}
              <div className="flex gap-1.5 py-2 overflow-x-auto text-[10px]">
                {['How to control bleeding', 'What to do if trapped', 'Translate emergency alert'].map((sug) => (
                  <button
                    key={sug}
                    onClick={() => {
                      setAiPrompt(sug);
                    }}
                    className="whitespace-nowrap px-2.5 py-1 rounded-full bg-[#F4F5F3] hover:bg-[#EAF0F6] border border-[#E5E9ED] text-[#34465D]"
                  >
                    {sug}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#E5E9ED]">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAISend()}
                  placeholder="Ask emergency triage, first aid, translation..."
                  className="flex-1 p-2.5 rounded-xl border border-[#E5E9ED] text-xs focus:outline-none focus:border-[#62BFCB]"
                />
                <button
                  onClick={handleAISend}
                  disabled={!aiPrompt.trim()}
                  className="p-2.5 rounded-xl bg-[#34465D] text-white disabled:opacity-40 hover:bg-[#233142]"
                >
                  <Send className="w-4 h-4 text-[#62BFCB]" />
                </button>
              </div>
            </div>
          )}

          {/* 5. SAFE ZONE DETAILS */}
          {activeModal === 'SAFE_ZONE_DETAILS' && modalData && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-[#E8F5E9] border border-[#239B62]/30 text-[#1B5E20]">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm">{modalData.name}</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#239B62] text-white">
                    {modalData.verified ? 'OFFICIAL VERIFIED' : 'COMMUNITY REPORT'}
                  </span>
                </div>
                <p className="text-xs mt-1">{modalData.description}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#F4F5F3] space-y-1.5 border border-[#E5E9ED]">
                <p><span className="text-[#6686A8]">Address:</span> {modalData.coords?.address || 'Sector Grid'}</p>
                <p><span className="text-[#6686A8]">Verified By:</span> {modalData.verifiedBy || 'Pending Authority Inspection'}</p>
                {modalData.capacity && (
                  <p><span className="text-[#6686A8]">Shelter Capacity:</span> {modalData.capacity.current} / {modalData.capacity.max} Occupants</p>
                )}
                <div>
                  <span className="text-[#6686A8]">Available Facilities:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {modalData.facilities?.map((f: string) => (
                      <span key={f} className="px-2 py-0.5 rounded bg-white text-[10px] font-medium border border-[#D3DAE2]">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                {!modalData.verified && (
                  <button
                    onClick={() => {
                      verifyZone(modalData.id, profile.displayName);
                      closeModal();
                      showToast({ title: 'Safe Zone Verified', description: 'Updated shelter status across mesh.', type: 'SAFE' });
                    }}
                    className="px-4 py-2 rounded-xl font-bold bg-[#239B62] text-white"
                  >
                    Confirm & Verify Shelter
                  </button>
                )}
                <button onClick={closeModal} className="px-4 py-2 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D]">
                  Close
                </button>
              </div>
            </div>
          )}

          {/* 6. DANGER ZONE DETAILS */}
          {activeModal === 'DANGER_ZONE_DETAILS' && modalData && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-[#FFEBEE] border border-[#DC4545]/40 text-[#B71C1C]">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm">{modalData.name}</h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DC4545] text-white">
                    HAZARD ALERT
                  </span>
                </div>
                <p className="text-xs mt-1">{modalData.description}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#F4F5F3] space-y-1.5 border border-[#E5E9ED]">
                <p><span className="text-[#6686A8]">Reported Location:</span> {modalData.coords?.address}</p>
                <p><span className="text-[#6686A8]">Verification:</span> {modalData.verifiedBy || 'Citizen Observation'}</p>
                <p className="text-[#DC4545] font-bold">AVOID THIS SECTOR. High risk of entrapment, structural hazard, or live currents.</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={closeModal} className="px-4 py-2 rounded-xl font-bold bg-[#34465D] text-white">
                  Acknowledged
                </button>
              </div>
            </div>
          )}

          {/* 7. LOCATION PERMISSION & GPS */}
          {activeModal === 'LOCATION_PERMISSION' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6686A8]">
                Shadow Network uses browser geolocation to accurately position your device on the Rescue Map and attach rescue coordinates during SOS calls.
              </p>

              <div className="p-3.5 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold">GPS Satellite Status:</span>
                  <span className="text-[#239B62] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Active (15m accuracy)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold">Current Sector:</span>
                  <span className="font-mono">28.6139° N, 77.2090° E</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold">Share Location with Mesh:</span>
                  <input
                    type="checkbox"
                    checked={profile.privacySettings.shareLocation}
                    onChange={(e) => updateProfile({
                      privacySettings: { ...profile.privacySettings, shareLocation: e.target.checked }
                    })}
                    className="w-4 h-4 accent-[#239B62]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={closeModal} className="px-4 py-2 rounded-xl font-bold bg-[#34465D] text-white">
                  Done
                </button>
              </div>
            </div>
          )}

          {/* 8. SAFETY STATUS UPDATE */}
          {activeModal === 'SAFETY_STATUS_UPDATE' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6686A8]">
                Select your current status to inform nearby responders and emergency contacts via the peer mesh:
              </p>
              <div className="space-y-2">
                {[
                  { status: 'SAFE', label: 'I AM SAFE', desc: 'No immediate assistance needed.', color: 'border-[#239B62] bg-[#E8F5E9] text-[#1B5E20]' },
                  { status: 'NEED_HELP', label: 'NEED HELP', desc: 'Need water, food, or non-critical assistance.', color: 'border-[#D99A32] bg-[#FFF8E1] text-[#B7791F]' },
                  { status: 'NEED_MEDICAL', label: 'NEED MEDICAL ASSISTANCE', desc: 'Injured person requiring first aid / paramedic.', color: 'border-[#DC4545] bg-[#FFEBEE] text-[#B71C1C]' },
                  { status: 'STRANDED', label: 'STRANDED / CANNOT EVACUATE', desc: 'Cut off by water, debris, or road block.', color: 'border-[#DC4545] bg-[#FFEBEE] text-[#B71C1C]' },
                  { status: 'LOOKING_FOR_SOMEONE', label: 'LOOKING FOR SOMEONE', desc: 'Separated from family member / missing person.', color: 'border-[#6686A8] bg-[#EAF0F6] text-[#34465D]' },
                ].map((item) => (
                  <button
                    key={item.status}
                    onClick={() => {
                      updateSafetyStatus(item.status as any);
                      closeModal();
                      showToast({ title: 'Safety Status Broadcasted', description: `Your status is now ${item.label}`, type: 'SAFE' });
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition-all hover:scale-[1.01] ${item.color}`}
                  >
                    <p className="font-bold text-xs">{item.label}</p>
                    <p className="text-[11px] opacity-80">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 9. SUBMIT FIELD REPORT */}
          {activeModal === 'EMERGENCY_REPORT_SUBMIT' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addSafeZone({
                  name: reportName,
                  type: reportType,
                  category: reportCategory,
                  coords: { lat: 28.6150, lng: 77.2150, address: 'Reported Sector' },
                  description: reportDesc,
                  facilities: ['Community Reported'],
                  verified: false,
                  source: 'COMMUNITY'
                });
                closeModal();
                showToast({ title: 'Report Submitted', description: 'Broadcasted to rescue map awaiting verification.', type: 'NETWORK' });
              }}
              className="space-y-3"
            >
              <div>
                <label className="block font-bold mb-1">Report Title / Landmark</label>
                <input
                  type="text"
                  required
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  placeholder="e.g. Fallen Tree on Highway, Water Distribution Station"
                  className="w-full p-2.5 rounded-xl border border-[#E5E9ED] text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <select
                    value={reportCategory}
                    onChange={(e: any) => setReportCategory(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#E5E9ED] text-xs"
                  >
                    <option value="SAFE">SAFE ZONE / SHELTER</option>
                    <option value="DANGER">DANGER / HAZARD</option>
                    <option value="WARNING">WARNING / UNVERIFIED</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Facility Type</label>
                  <select
                    value={reportType}
                    onChange={(e: any) => setReportType(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#E5E9ED] text-xs"
                  >
                    <option value="SHELTER">Shelter / Camp</option>
                    <option value="HOSPITAL">Medical Facility</option>
                    <option value="SAFE_HIGH_GROUND">Roadway / Ground</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Situation Description</label>
                <textarea
                  required
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Detail available supplies, water depth, obstructions..."
                  className="w-full p-2.5 rounded-xl border border-[#E5E9ED] text-xs min-h-[70px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeModal} className="px-4 py-2 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl font-bold bg-[#34465D] text-white">
                  Broadcast Report
                </button>
              </div>
            </form>
          )}

          {/* 10. DEVICE CONNECTED / DISCONNECTED */}
          {(activeModal === 'DEVICE_CONNECTED' || activeModal === 'DEVICE_DISCONNECTED') && modalData && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-1.5 font-mono">
                <p><span className="text-[#6686A8]">Peer Name:</span> {modalData.name}</p>
                <p><span className="text-[#6686A8]">Node ID:</span> {modalData.id}</p>
                <p><span className="text-[#6686A8]">Signal (RSSI):</span> {modalData.rssi} dBm</p>
                <p><span className="text-[#6686A8]">Link Type:</span> {modalData.connectionType}</p>
              </div>
              <div className="flex justify-end gap-2">
                {activeModal === 'DEVICE_DISCONNECTED' ? (
                  <button
                    onClick={() => {
                      reconnectPeer(modalData.id);
                      closeModal();
                    }}
                    className="px-4 py-2 rounded-xl font-bold bg-[#239B62] text-white"
                  >
                    Attempt Reconnection
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      disconnectPeer(modalData.id);
                      closeModal();
                    }}
                    className="px-4 py-2 rounded-xl font-bold bg-[#DC4545] text-white"
                  >
                    Disconnect Link
                  </button>
                )}
                <button onClick={closeModal} className="px-4 py-2 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D]">
                  Close
                </button>
              </div>
            </div>
          )}

          {/* 11. LOGOUT / RESET CONFIRM */}
          {activeModal === 'LOGOUT_CONFIRM' && (
            <div className="space-y-3">
              <p className="text-xs text-[#DC4545] font-bold">
                Resetting node identity will generate a new cryptographic anonymous device ID and clear local cached session credentials.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={closeModal} className="px-4 py-2 rounded-xl font-bold bg-[#EAF0F6] text-[#34465D]">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    logout();
                    closeModal();
                    showToast({ title: 'Node Identity Reset', description: 'Fresh guest device node initialized.', type: 'NETWORK' });
                  }}
                  className="px-4 py-2 rounded-xl font-bold bg-[#DC4545] text-white"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}

          {/* 12. FALLBACK DEFAULT MODAL */}
          {!['SOS_CONFIRM', 'SOS_DETAILS', 'QR_PAIRING', 'AI_ASSISTANT', 'SAFE_ZONE_DETAILS', 'DANGER_ZONE_DETAILS', 'LOCATION_PERMISSION', 'SAFETY_STATUS_UPDATE', 'EMERGENCY_REPORT_SUBMIT', 'DEVICE_CONNECTED', 'DEVICE_DISCONNECTED', 'LOGOUT_CONFIRM'].includes(activeModal) && (
            <div className="space-y-3">
              <p className="text-xs text-[#6686A8]">
                Operation completed successfully across the local peer-to-peer storage engine.
              </p>
              <div className="flex justify-end">
                <button onClick={closeModal} className="px-4 py-2 rounded-xl font-bold bg-[#34465D] text-white">
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
