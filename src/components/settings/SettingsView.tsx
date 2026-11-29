import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Shield, 
  MapPin, 
  HardDrive, 
  Key, 
  Lock, 
  Trash2, 
  CheckCircle2, 
  Sparkles,
  Download
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import { storageService } from '../../services/storageService';
import { GeoapifyService } from '../../services/geoapifyService';

export const SettingsView: React.FC = () => {
  const { profile, updateProfile, logout } = useAuth();
  const { showToast } = useModal();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bloodGroup, setBloodGroup] = useState(profile.emergencyInfo?.bloodGroup || 'O+');
  const [allergies, setAllergies] = useState(profile.emergencyInfo?.allergies || 'None');
  const [contactName, setContactName] = useState(profile.emergencyContact?.name || '');
  const [contactPhone, setContactPhone] = useState(profile.emergencyContact?.phone || '');
  const [geminiKey, setGeminiKey] = useState(storageService.getGeminiApiKey());
  const [mapsKey, setMapsKey] = useState(storageService.getGoogleMapsKey());
  const [geoapifyKey, setGeoapifyKey] = useState(GeoapifyService.getApiKey());

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName,
      emergencyInfo: {
        bloodGroup,
        allergies
      },
      emergencyContact: {
        name: contactName,
        relationship: 'Primary Contact',
        phone: contactPhone
      }
    });

    storageService.saveGeminiApiKey(geminiKey);
    storageService.saveGoogleMapsKey(mapsKey);
    GeoapifyService.saveApiKey(geoapifyKey);

    showToast({
      title: 'Settings Saved',
      description: 'Profile and offline parameters updated.',
      type: 'SAFE'
    });
  };

  const handleClearAllStorage = () => {
    if (confirm('Are you sure you want to clear all offline cached messages, reports, and reset your anonymous node identity?')) {
      storageService.clearAllData();
      showToast({ title: 'Local Storage Cleared', description: 'Application reset to factory state.', type: 'INFO' });
      setTimeout(() => window.location.reload(), 500);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
          System Configuration & Privacy Settings
        </h1>
        <p className="text-xs text-[#6686A8] mt-0.5">
          Configure node identity, emergency contacts, cryptographic keys, and offline storage persistence.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Node Profile Section */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5E9ED]">
            <User className="w-5 h-5 text-[#62BFCB]" />
            <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
              Node Profile & Identification
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold mb-1">Display Call-Sign / Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Anonymous Node ID</label>
              <input
                type="text"
                disabled
                value={profile.id}
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED] bg-[#F4F5F3] font-mono text-[#6686A8]"
              />
            </div>
          </div>
        </div>

        {/* Emergency Medical & Kin Contacts (Optional & User-Controlled) */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5E9ED]">
            <Shield className="w-5 h-5 text-[#239B62]" />
            <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
              Emergency Medical & Kin Contacts
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold mb-1">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED]"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Allergies / Critical Notes</label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g. Penicillin, Asthma"
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Emergency Contact Person</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Full Name"
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Emergency Contact Phone</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED]"
              />
            </div>
          </div>
        </div>

        {/* External Service API Keys */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5E9ED]">
            <Sparkles className="w-5 h-5 text-[#D99A32]" />
            <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
              External API Credentials (Optional)
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold mb-1">AI Assistant API Key (xAI Grok or Google Gemini)</label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="grok_... or AIzaSy... (Configured with xAI Grok 2)"
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED] font-mono"
              />
              <p className="text-[10px] text-[#6686A8] mt-1">
                Supports live xAI Grok (grok-2 / grok-beta) and Google Gemini 1.5 Flash. If offline or omitted, Shadow Network engages the built-in emergency triage engine.
              </p>
            </div>

            <div>
              <label className="block font-bold mb-1">Geoapify Map Tiles & Places API Key</label>
              <input
                type="password"
                value={geoapifyKey}
                onChange={(e) => setGeoapifyKey(e.target.value)}
                placeholder="5322aa... (Configured & Active)"
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED] font-mono text-xs"
              />
              <p className="text-[10px] text-[#239B62] font-semibold mt-1">
                ✓ Geoapify API Active: High-resolution emergency map tiles, address geocoding, and live Indian hospital discovery.
              </p>
            </div>

            <div>
              <label className="block font-bold mb-1">Google Maps API Key</label>
              <input
                type="password"
                value={mapsKey}
                onChange={(e) => setMapsKey(e.target.value)}
                placeholder="AIzaSy... (Optional online map tiles)"
                className="w-full p-2.5 rounded-xl border border-[#E5E9ED] font-mono"
              />
            </div>
          </div>
        </div>

        {/* Save & Reset Buttons */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleClearAllStorage}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-[#FFEBEE] text-[#DC4545] border border-[#DC4545]/30 hover:bg-[#FFCDD2] flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Wipe All Cached Data</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl font-bold text-xs bg-[#34465D] text-white hover:bg-[#233142] shadow-sm transition-all"
          >
            Save All Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
