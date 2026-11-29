import React, { useState } from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Filter, 
  Search, 
  Share2, 
  Info,
  Radio,
  FileCheck
} from 'lucide-react';
import { useAlerts } from '../../context/AlertsContext';
import { useModal } from '../../context/ModalContext';
import { useAuth } from '../../context/AuthContext';
import { EmergencyCategory, TriagePriority } from '../../types';

export const EmergencySOSView: React.FC = () => {
  const { sosAlerts, myActiveSOS, resolveSOS, cancelSOS } = useAlerts();
  const { openModal, showToast } = useModal();
  const { profile } = useAuth();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAlerts = sosAlerts.filter((alert) => {
    if (categoryFilter !== 'ALL' && alert.category !== categoryFilter) return false;
    if (statusFilter !== 'ALL' && alert.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        alert.id.toLowerCase().includes(q) ||
        alert.creatorName.toLowerCase().includes(q) ||
        alert.message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Emergency Distress & SOS System
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Decentralized emergency flood protocol. High-priority packets traverse all available peer nodes.
          </p>
        </div>

        <button
          onClick={() => openModal('SOS_CONFIRM')}
          className="px-6 py-3 rounded-2xl font-black text-sm bg-gradient-to-r from-[#DC4545] to-[#B71C1C] text-white hover:scale-105 active:scale-95 shadow-glow-danger flex items-center gap-2 tracking-wider transition-all"
        >
          <ShieldAlert className="w-5 h-5 animate-pulse" />
          <span>TRIGGER DISTRESS SOS</span>
        </button>
      </div>

      {/* Active User Distress Banner */}
      {myActiveSOS && (
        <div className="p-6 rounded-3xl bg-[#FFEBEE] border-2 border-[#DC4545] text-[#B71C1C] shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#DC4545] text-white flex items-center justify-center animate-pulse">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DC4545] text-white">
                  LIVE BROADCAST IN PROGRESS
                </span>
                <h3 className="text-lg font-black text-[#B71C1C] mt-1">
                  SOS Alert Reference: {myActiveSOS.id}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  resolveSOS(myActiveSOS.id, 'Self-reported safe by user.');
                  showToast({ title: 'SOS Resolved', description: 'Distress status cancelled and cleared from mesh.', type: 'SAFE' });
                }}
                className="px-4 py-2 rounded-xl bg-[#239B62] text-white font-bold text-xs hover:bg-[#1B5E20] transition-colors"
              >
                Mark Myself Rescued / Safe
              </button>
              <button
                onClick={() => {
                  cancelSOS(myActiveSOS.id);
                  showToast({ title: 'SOS Cancelled', description: 'Alert recalled.', type: 'INFO' });
                }}
                className="px-3 py-2 rounded-xl bg-white text-[#DC4545] font-bold text-xs border border-[#DC4545]/30 hover:bg-[#F4F5F3]"
              >
                Cancel Alert
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-[#DC4545]/20 text-xs">
            <div>
              <p className="text-[#DC4545]/80 font-bold">Category</p>
              <p className="font-extrabold text-[#B71C1C]">{myActiveSOS.category}</p>
            </div>
            <div>
              <p className="text-[#DC4545]/80 font-bold">Mesh Hops</p>
              <p className="font-extrabold text-[#B71C1C]">{myActiveSOS.relayCount} peer hops</p>
            </div>
            <div>
              <p className="text-[#DC4545]/80 font-bold">Time Triggered</p>
              <p className="font-extrabold text-[#B71C1C]">{new Date(myActiveSOS.timestamp).toLocaleTimeString()}</p>
            </div>
            <div>
              <p className="text-[#DC4545]/80 font-bold">GPS Coordinates</p>
              <p className="font-mono font-bold text-[#B71C1C]">
                {myActiveSOS.location ? `${myActiveSOS.location.lat.toFixed(4)}, ${myActiveSOS.location.lng.toFixed(4)}` : 'Coordinates Hidden'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Emergency History & Mesh Alerts Log */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-[#DC4545]" />
            <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
              Emergency Alerts Broadcast Log ({filteredAlerts.length})
            </h3>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6686A8] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search alerts, names..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 rounded-xl border border-[#E5E9ED] text-xs focus:outline-none focus:border-[#DC4545]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#E5E9ED] text-xs font-semibold text-[#34465D] bg-white"
            >
              <option value="ALL">All Categories</option>
              <option value="GENERAL">General</option>
              <option value="MEDICAL">Medical</option>
              <option value="TRAPPED">Trapped</option>
              <option value="EVACUATION">Evacuation</option>
              <option value="MISSING_PERSON">Missing Person</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#E5E9ED] text-xs font-semibold text-[#34465D] bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>

        {/* Alerts Grid */}
        <div className="space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="py-12 text-center text-[#6686A8] text-xs">
              No emergency alerts match the selected criteria.
            </div>
          ) : (
            filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                onClick={() => openModal('SOS_DETAILS', alert)}
                className="p-4 rounded-2xl bg-[#F4F5F3] hover:bg-[#EAF0F6] border border-[#E5E9ED] transition-all cursor-pointer flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      alert.status === 'ACTIVE'
                        ? 'bg-[#DC4545] text-white shadow-glow-danger'
                        : alert.status === 'ASSIGNED'
                        ? 'bg-[#D99A32] text-white'
                        : 'bg-[#239B62] text-white'
                    }`}
                  >
                    <ShieldAlert className="w-5 h-5" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-[#34465D]">{alert.id}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          alert.category === 'MEDICAL'
                            ? 'bg-[#FFEBEE] text-[#DC4545] border border-[#DC4545]/30'
                            : alert.category === 'TRAPPED'
                            ? 'bg-[#FFF8E1] text-[#D99A32] border border-[#D99A32]/30'
                            : 'bg-[#EAF0F6] text-[#34465D] border border-[#6686A8]/30'
                        }`}
                      >
                        {alert.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          alert.status === 'ACTIVE'
                            ? 'bg-[#DC4545] text-white'
                            : alert.status === 'ASSIGNED'
                            ? 'bg-[#D99A32] text-white'
                            : 'bg-[#239B62] text-white'
                        }`}
                      >
                        {alert.status}
                      </span>
                    </div>

                    <p className="text-xs text-[#34465D] font-medium leading-relaxed">
                      {alert.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6686A8] pt-1">
                      <span>By: <b className="text-[#34465D]">{alert.creatorName}</b></span>
                      <span>•</span>
                      <span>{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>•</span>
                      <span className="text-[#62BFCB] font-bold">{alert.relayCount} Mesh Hops</span>
                      {alert.location && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1 text-[#239B62]">
                            <MapPin className="w-3 h-3" />
                            GPS Attached
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button className="px-3.5 py-1.5 rounded-xl font-bold text-xs bg-white text-[#34465D] border border-[#D3DAE2] group-hover:bg-[#34465D] group-hover:text-white transition-colors shrink-0">
                  Inspect Alert
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
