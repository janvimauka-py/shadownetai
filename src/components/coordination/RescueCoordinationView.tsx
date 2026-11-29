import React, { useState } from 'react';
import { 
  LifeBuoy, 
  ShieldAlert, 
  UserCheck, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Filter, 
  Users, 
  FileText,
  Radio
} from 'lucide-react';
import { useAlerts } from '../../context/AlertsContext';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import { SOSAlert } from '../../types';

export const RescueCoordinationView: React.FC = () => {
  const { sosAlerts, resolveSOS } = useAlerts();
  const { profile, updateProfile } = useAuth();
  const { showToast } = useModal();

  const [triageFilter, setTriageFilter] = useState<'ALL' | 'CRITICAL' | 'MEDICAL' | 'TRAPPED'>('ALL');

  const responderRoles = [
    { id: 'CITIZEN', label: 'Citizen (Observer)' },
    { id: 'VOLUNTEER', label: 'Field Volunteer' },
    { id: 'RESPONDER_PARAMEDIC', label: 'Paramedic / First Responder' },
    { id: 'RESPONDER_SEARCH_RESCUE', label: 'Search & Rescue Unit' },
    { id: 'DISPATCHER', label: 'Incident Dispatcher' },
  ];

  const filteredTriage = sosAlerts.filter((a) => {
    if (triageFilter === 'CRITICAL' && a.priority !== 'CRITICAL') return false;
    if (triageFilter === 'MEDICAL' && a.category !== 'MEDICAL') return false;
    if (triageFilter === 'TRAPPED' && a.category !== 'TRAPPED') return false;
    return true;
  });

  const handleAssignToMe = (alert: SOSAlert) => {
    alert.status = 'ASSIGNED';
    alert.assignedTo = `${profile.displayName} (${profile.role})`;
    showToast({
      title: 'SOS Incident Assigned',
      description: `Dispatched to ${profile.displayName}.`,
      type: 'SAFE'
    });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5E9] text-[#1B5E20] text-xs font-bold mb-1 border border-[#239B62]/30">
            <UserCheck className="w-3.5 h-3.5 text-[#239B62]" />
            <span>DISASTER RESPONSE CONSOLE</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Rescue Coordination Centre
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Triage management, responder unit dispatching, and live field status synchronization across mesh nodes.
          </p>
        </div>

        {/* Responder Role Switcher */}
        <div className="flex items-center gap-2 p-2 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm">
          <span className="text-xs font-bold text-[#6686A8]">Active Role:</span>
          <select
            value={profile.role}
            onChange={(e: any) => {
              updateProfile({ role: e.target.value });
              showToast({ title: 'Responder Role Updated', description: `Switched to ${e.target.value}`, type: 'INFO' });
            }}
            className="text-xs font-bold text-[#34465D] bg-[#F4F5F3] px-3 py-1.5 rounded-xl border border-[#E5E9ED] focus:outline-none"
          >
            {responderRoles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Triage Queue Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm space-y-1">
          <p className="text-xs font-bold text-[#DC4545] uppercase">Priority 1 (Critical)</p>
          <p className="text-3xl font-black text-[#DC4545]">
            {sosAlerts.filter(a => a.priority === 'CRITICAL' && a.status === 'ACTIVE').length}
          </p>
          <p className="text-[11px] text-[#6686A8]">Trapped / Life-threatening calls</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm space-y-1">
          <p className="text-xs font-bold text-[#D99A32] uppercase">Units Dispatched</p>
          <p className="text-3xl font-black text-[#D99A32]">
            {sosAlerts.filter(a => a.status === 'ASSIGNED').length}
          </p>
          <p className="text-[11px] text-[#6686A8]">Currently en route to target</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm space-y-1">
          <p className="text-xs font-bold text-[#239B62] uppercase">Incidents Resolved</p>
          <p className="text-3xl font-black text-[#239B62]">
            {sosAlerts.filter(a => a.status === 'RESOLVED').length}
          </p>
          <p className="text-[11px] text-[#6686A8]">Survivors evacuated or stabilized</p>
        </div>
      </div>

      {/* Triage Queue Table */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
            Active Emergency Triage Queue
          </h3>

          <div className="flex items-center gap-1.5 text-xs font-bold">
            {(['ALL', 'CRITICAL', 'MEDICAL', 'TRAPPED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setTriageFilter(f)}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  triageFilter === f
                    ? 'bg-[#34465D] text-white'
                    : 'bg-[#F4F5F3] text-[#6686A8] hover:text-[#34465D]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredTriage.map((alert) => (
            <div
              key={alert.id}
              className="p-5 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-[#34465D]">{alert.id}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      alert.priority === 'CRITICAL' ? 'bg-[#DC4545] text-white' : 'bg-[#D99A32] text-white'
                    }`}
                  >
                    PRIORITY: {alert.priority}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#34465D] border border-[#D3DAE2]">
                    {alert.category}
                  </span>
                </div>

                <p className="text-xs font-medium text-[#34465D] leading-relaxed max-w-2xl">
                  {alert.message}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6686A8]">
                  <span>Caller: <b>{alert.creatorName}</b></span>
                  <span>•</span>
                  <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                  <span>•</span>
                  <span>Battery: {alert.batteryStatus || 50}%</span>
                  {alert.assignedTo && (
                    <>
                      <span>•</span>
                      <span className="text-[#239B62] font-bold">Assigned to: {alert.assignedTo}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {alert.status === 'ACTIVE' && (
                  <button
                    onClick={() => handleAssignToMe(alert)}
                    className="px-4 py-2 rounded-xl font-bold text-xs bg-[#34465D] text-white hover:bg-[#233142] transition-colors"
                  >
                    Accept Incident & Dispatch
                  </button>
                )}
                {alert.status === 'ASSIGNED' && (
                  <button
                    onClick={() => {
                      resolveSOS(alert.id, `Resolved on-scene by ${profile.displayName}`);
                      showToast({ title: 'Incident Resolved', description: 'Marked complete on triage board.', type: 'SAFE' });
                    }}
                    className="px-4 py-2 rounded-xl font-bold text-xs bg-[#239B62] text-white hover:bg-[#1B5E20] transition-colors"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
