import React, { useState } from 'react';
import { 
  HeartPulse, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  Users, 
  Radio, 
  Lock,
  Share2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import { SafetyStatusType } from '../../types';

export const SafetyStatusView: React.FC = () => {
  const { profile, updateSafetyStatus, updateProfile } = useAuth();
  const { showToast } = useModal();

  const [broadcastScope, setBroadcastScope] = useState<'ALL' | 'CONTACTS_ONLY' | 'MUTED'>(
    profile.privacySettings.broadcastStatus || 'ALL'
  );

  const statuses: {
    type: SafetyStatusType;
    label: string;
    description: string;
    color: string;
    badgeColor: string;
    icon: any;
  }[] = [
    {
      type: 'SAFE',
      label: 'I AM SAFE',
      description: 'You and your dependents are in a secure location and do not need immediate rescue.',
      color: 'border-[#239B62] bg-[#E8F5E9] text-[#1B5E20]',
      badgeColor: 'bg-[#239B62]',
      icon: CheckCircle2
    },
    {
      type: 'NEED_HELP',
      label: 'NEED ASSISTANCE / SUPPLIES',
      description: 'Require dry rations, clean drinking water, tarp, or non-life-threatening assistance.',
      color: 'border-[#D99A32] bg-[#FFF8E1] text-[#B7791F]',
      badgeColor: 'bg-[#D99A32]',
      icon: AlertTriangle
    },
    {
      type: 'NEED_MEDICAL',
      label: 'NEED MEDICAL ASSISTANCE',
      description: 'Injured individual requiring first aid, wound dressing, or paramedic intervention.',
      color: 'border-[#DC4545] bg-[#FFEBEE] text-[#B71C1C]',
      badgeColor: 'bg-[#DC4545]',
      icon: ShieldAlert
    },
    {
      type: 'STRANDED',
      label: 'STRANDED / CANNOT EVACUATE',
      description: 'Surrounded by rising water, landslides, or debris. Safe for now but unable to move.',
      color: 'border-[#DC4545] bg-[#FFEBEE] text-[#B71C1C]',
      badgeColor: 'bg-[#DC4545]',
      icon: AlertTriangle
    },
    {
      type: 'LOOKING_FOR_SOMEONE',
      label: 'LOOKING FOR SOMEONE',
      description: 'Separated from family, child, or colleague. Actively seeking location coordinates.',
      color: 'border-[#6686A8] bg-[#EAF0F6] text-[#34465D]',
      badgeColor: 'bg-[#6686A8]',
      icon: Users
    }
  ];

  const handleSelectStatus = (newStatus: SafetyStatusType) => {
    updateSafetyStatus(newStatus);
    showToast({
      title: 'Safety Status Broadcasted',
      description: `Your status is now ${newStatus} across the peer mesh.`,
      type: 'SAFE'
    });
  };

  const handleScopeChange = (scope: 'ALL' | 'CONTACTS_ONLY' | 'MUTED') => {
    setBroadcastScope(scope);
    updateProfile({
      privacySettings: { ...profile.privacySettings, broadcastStatus: scope }
    });
    showToast({
      title: 'Broadcast Scope Updated',
      description: `Status visibility set to ${scope}.`,
      type: 'INFO'
    });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
          Personal Safety Status Beacon
        </h1>
        <p className="text-xs text-[#6686A8] mt-0.5">
          Regularly update your condition. Your status is transmitted across the peer mesh so family and rescue teams know you are safe.
        </p>
      </div>

      {/* Current Active Status Card */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-[#6686A8] uppercase tracking-wider">
            Current Status on Mesh
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`w-3.5 h-3.5 rounded-full ${
                profile.safetyStatus === 'SAFE'
                  ? 'bg-[#239B62]'
                  : profile.safetyStatus === 'NEED_HELP'
                  ? 'bg-[#D99A32]'
                  : 'bg-[#DC4545]'
              }`}
            />
            <h2 className="text-xl font-black text-[#34465D]">{profile.safetyStatus}</h2>
          </div>
          <p className="text-xs text-[#6686A8] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Last broadcasted: {new Date(profile.lastStatusUpdate).toLocaleTimeString()}
          </p>
        </div>

        {/* Privacy Broadcast Scope */}
        <div className="space-y-1 text-xs">
          <span className="font-bold text-[#34465D]">Broadcast Audience</span>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F5F3] border border-[#E5E9ED]">
            {(['ALL', 'CONTACTS_ONLY', 'MUTED'] as const).map((scope) => (
              <button
                key={scope}
                onClick={() => handleScopeChange(scope)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  broadcastScope === scope
                    ? 'bg-[#34465D] text-white'
                    : 'text-[#6686A8] hover:text-[#34465D]'
                }`}
              >
                {scope.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Select Condition Options */}
      <div className="space-y-3">
        <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
          Tap to Update Your Safety Condition
        </h3>

        <div className="space-y-3">
          {statuses.map((item) => {
            const Icon = item.icon;
            const isSelected = profile.safetyStatus === item.type;

            return (
              <button
                key={item.type}
                onClick={() => handleSelectStatus(item.type)}
                className={`w-full p-5 rounded-2xl border-2 text-left transition-all hover:scale-[1.01] flex items-start gap-4 ${
                  isSelected ? `${item.color} shadow-md` : 'border-[#E5E9ED] bg-white hover:bg-[#F4F5F3]'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.badgeColor} text-white`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-sm text-[#34465D]">{item.label}</h4>
                    {isSelected && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#34465D] border border-[#D3DAE2]">
                        CURRENT STATUS
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6686A8] leading-relaxed">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
