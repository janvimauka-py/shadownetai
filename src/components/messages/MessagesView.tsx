import React, { useState } from 'react';
import { 
  MessageSquare, 
  Send, 
  Lock, 
  Radio, 
  Clock, 
  CheckCheck, 
  Check, 
  ShieldAlert, 
  Search, 
  ArrowRight,
  Hash,
  User,
  RefreshCw
} from 'lucide-react';
import { useMesh } from '../../context/MeshContext';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import { ChatMessage } from '../../types';

export const MessagesView: React.FC = () => {
  const { messages, sendMessage, peers } = useMesh();
  const { profile } = useAuth();
  const { showToast } = useModal();

  const [activeChannel, setActiveChannel] = useState<string>('emergency-broadcast');
  const [inputText, setInputText] = useState('');
  const [isEmergencyPriority, setIsEmergencyPriority] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const channels = [
    { id: 'emergency-broadcast', name: 'Emergency Broadcast', isPublic: true, count: messages.filter(m => m.conversationId === 'emergency-broadcast').length },
    { id: 'medical-triage', name: 'Medical & First-Aid Triage', isPublic: true, count: messages.filter(m => m.conversationId === 'medical-triage').length },
    { id: 'relief-logistics', name: 'Shelter & Supply Logistics', isPublic: true, count: messages.filter(m => m.conversationId === 'relief-logistics').length },
  ];

  const currentMessages = messages.filter((m) => {
    if (activeChannel.startsWith('node-')) {
      const targetNodeId = activeChannel.replace('node-', '');
      return (
        (m.senderId === targetNodeId && m.recipientId === profile.id) ||
        (m.senderId === profile.id && m.recipientId === targetNodeId)
      );
    }
    return m.conversationId === activeChannel;
  }).filter((m) => {
    if (!searchQuery) return true;
    return m.text.toLowerCase().includes(searchQuery.toLowerCase()) || m.senderName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText.trim();
    setInputText('');

    const targetRecipient = activeChannel.startsWith('node-')
      ? activeChannel.replace('node-', '')
      : '*';

    await sendMessage(textToSend, targetRecipient, isEmergencyPriority);
    setIsEmergencyPriority(false);

    showToast({
      title: 'Packet Dispatched into Mesh',
      description: 'Stored locally and forwarded across reachable peers.',
      type: 'NETWORK'
    });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Encrypted Offline Messaging
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Peer-to-peer store-and-forward mesh chat. Sealed with W3C WebCrypto P-256 ECDSA & AES-256-GCM.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8F5E9] border border-[#239B62]/30 text-xs font-bold text-[#1B5E20]">
            <Lock className="w-3.5 h-3.5 text-[#239B62]" />
            <span>End-to-End Encrypted</span>
          </div>
        </div>
      </div>

      {/* Main Messaging Layout */}
      <div className="flex-1 bg-white rounded-3xl border border-[#E5E9ED] shadow-sm flex overflow-hidden min-h-[500px]">
        {/* Left Sidebar: Channels & Peer Direct Messages */}
        <div className="w-72 border-r border-[#E5E9ED] flex flex-col bg-[#F4F5F3]/50">
          <div className="p-3 border-b border-[#E5E9ED]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6686A8] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[#E5E9ED] text-xs bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {/* Public Mesh Channels */}
            <div>
              <p className="text-[10px] font-bold text-[#6686A8] uppercase tracking-wider px-2 mb-1.5">
                Mesh Broadcast Channels
              </p>
              <div className="space-y-1">
                {channels.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setActiveChannel(ch.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      activeChannel === ch.id
                        ? 'bg-[#34465D] text-white shadow-sm'
                        : 'text-[#34465D] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Hash className={`w-3.5 h-3.5 ${activeChannel === ch.id ? 'text-[#62BFCB]' : 'text-[#6686A8]'}`} />
                      <span className="truncate">{ch.name}</span>
                    </div>
                    {ch.count > 0 && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeChannel === ch.id ? 'bg-white/20 text-white' : 'bg-[#EAF0F6] text-[#34465D]'}`}>
                        {ch.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Nearby Peers */}
            <div>
              <p className="text-[10px] font-bold text-[#6686A8] uppercase tracking-wider px-2 mb-1.5">
                Nearby Discovered Peers ({peers.length})
              </p>
              <div className="space-y-1">
                {peers.map((peer) => {
                  const channelId = `node-${peer.id}`;
                  const isSelected = activeChannel === channelId;

                  return (
                    <button
                      key={peer.id}
                      onClick={() => setActiveChannel(channelId)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-[#34465D] text-white shadow-sm'
                          : 'text-[#34465D] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className={`w-2 h-2 rounded-full ${peer.status === 'CONNECTED' ? 'bg-[#62BFCB]' : 'bg-[#D99A32]'}`} />
                        <span className="truncate">{peer.name}</span>
                      </div>
                      <span className="text-[10px] text-[#6686A8] font-mono">{peer.rssi}dBm</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Area: Chat Messages & Input */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Channel Header */}
          <div className="h-14 px-6 border-b border-[#E5E9ED] flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#34465D]">
                {channels.find(c => c.id === activeChannel)?.name || `Direct Peer Link [${activeChannel.replace('node-', '')}]`}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EAF0F6] text-[#6686A8]">
                Mesh Scope: {activeChannel.startsWith('node-') ? '1-to-1 P2P' : 'Broadcast Flood'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[#239B62] font-semibold">
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Cryptographic Relay Active</span>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {currentMessages.length === 0 ? (
              <div className="py-20 text-center text-[#6686A8] text-xs">
                No messages recorded in this channel yet. Send an emergency update below.
              </div>
            ) : (
              currentMessages.map((msg) => {
                const isMe = msg.senderId === profile.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[11px] text-[#6686A8]">
                      <span className="font-bold text-[#34465D]">{msg.senderName}</span>
                      <span>•</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {msg.encrypted && (
                        <span title="Encrypted Payload">
                          <Lock className="w-3 h-3 text-[#239B62]" />
                        </span>
                      )}
                    </div>

                    <div
                      className={`max-w-[75%] p-3.5 rounded-2xl text-xs space-y-1.5 shadow-sm ${
                        msg.isEmergencyAlert
                          ? 'bg-[#FFEBEE] border-2 border-[#DC4545] text-[#B71C1C]'
                          : isMe
                          ? 'bg-[#34465D] text-white rounded-br-none'
                          : 'bg-[#F4F5F3] text-[#34465D] rounded-bl-none border border-[#E5E9ED]'
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>

                    {/* Delivery & Mesh Hop Metadata */}
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-[#6686A8]">
                      <span className="font-mono text-[#62BFCB] font-bold">
                        {msg.hopCount} hop{msg.hopCount > 1 ? 's' : ''} [{msg.relayPath.join(' → ')}]
                      </span>
                      <span>•</span>
                      <span className="font-bold flex items-center gap-1">
                        {msg.status === 'DELIVERED' && <CheckCheck className="w-3 h-3 text-[#239B62]" />}
                        {msg.status === 'RELAYED' && <RefreshCw className="w-3 h-3 text-[#62BFCB]" />}
                        {msg.status === 'SENT' && <Check className="w-3 h-3 text-[#6686A8]" />}
                        {msg.status === 'QUEUED' && <Clock className="w-3 h-3 text-[#D99A32]" />}
                        <span>{msg.status}</span>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Chat Message Input Bar */}
          <form onSubmit={handleSend} className="p-4 border-t border-[#E5E9ED] bg-[#F4F5F3]/40 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer text-[#DC4545] font-bold">
                <input
                  type="checkbox"
                  checked={isEmergencyPriority}
                  onChange={(e) => setIsEmergencyPriority(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#DC4545]"
                />
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Mark as Critical Emergency Priority</span>
              </label>

              <span className="text-[11px] text-[#6686A8]">
                Store-and-forward caching enabled
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Broadcast emergency message to mesh peers..."
                className="flex-1 p-3 rounded-xl border border-[#E5E9ED] text-xs bg-white focus:outline-none focus:border-[#62BFCB]"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="px-5 py-3 rounded-xl bg-[#34465D] text-white font-bold text-xs hover:bg-[#233142] disabled:opacity-40 flex items-center gap-2 shadow-sm transition-all"
              >
                <Send className="w-4 h-4 text-[#62BFCB]" />
                <span>Transmit</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
