import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { MeshProvider } from './context/MeshContext';
import { AlertsProvider } from './context/AlertsContext';
import { ModalProvider, useModal } from './context/ModalContext';

import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { ToastContainer } from './components/common/ToastContainer';
import { AllModals } from './components/modals/AllModals';

import { LandingPage } from './components/landing/LandingPage';
import { OverviewView } from './components/dashboard/OverviewView';
import { NetworkRadarView } from './components/radar/NetworkRadarView';
import { EmergencySOSView } from './components/sos/EmergencySOSView';
import { MessagesView } from './components/messages/MessagesView';
import { RescueMapView } from './components/map/RescueMapView';
import { SafetyStatusView } from './components/safety/SafetyStatusView';
import { EmergencyBoardView } from './components/board/EmergencyBoardView';
import { AIAssistantView } from './components/ai/AIAssistantView';
import { RescueCoordinationView } from './components/coordination/RescueCoordinationView';
import { DeviceConnectionsView } from './components/connections/DeviceConnectionsView';
import { OfflineMapManagerView } from './components/map/OfflineMapManagerView';
import { NetworkLabView } from './components/lab/NetworkLabView';
import { SettingsView } from './components/settings/SettingsView';
import { IndiaIntelligenceMapView } from './components/india/IndiaIntelligenceMapView';
import { NationalAlertCentreView } from './components/india/NationalAlertCentreView';

import { Sparkles } from 'lucide-react';

const AppContent: React.FC = () => {
  const [showLanding, setShowLanding] = useState(false);
  const [currentView, setCurrentView] = useState('OVERVIEW');
  const { openModal } = useModal();

  if (showLanding) {
    return (
      <LandingPage
        onEnterNetwork={() => setShowLanding(false)}
        onExploreLab={() => {
          setShowLanding(false);
          setCurrentView('LAB');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F5F3] flex flex-col selection:bg-[#62BFCB] selection:text-white">
      {/* Top Navbar */}
      <Navbar onNavigate={setCurrentView} currentView={currentView} />

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={setCurrentView}
          onOpenLanding={() => setShowLanding(true)}
        />

        {/* Content View Container */}
        <main className="flex-1 overflow-y-auto">
          {currentView === 'OVERVIEW' && <OverviewView onNavigate={setCurrentView} />}
          {currentView === 'INDIA_MAP' && <IndiaIntelligenceMapView />}
          {currentView === 'NATIONAL_ALERTS' && <NationalAlertCentreView />}
          {currentView === 'RADAR' && <NetworkRadarView />}
          {currentView === 'SOS' && <EmergencySOSView />}
          {currentView === 'MESSAGES' && <MessagesView />}
          {currentView === 'MAP' && (
            <RescueMapView onOpenOfflineManager={() => setCurrentView('OFFLINE_MAPS')} />
          )}
          {currentView === 'SAFETY' && <SafetyStatusView />}
          {currentView === 'BOARD' && <EmergencyBoardView />}
          {currentView === 'AI_ASSISTANT' && <AIAssistantView />}
          {currentView === 'COORDINATION' && <RescueCoordinationView />}
          {currentView === 'CONNECTIONS' && <DeviceConnectionsView />}
          {currentView === 'OFFLINE_MAPS' && <OfflineMapManagerView />}
          {currentView === 'LAB' && <NetworkLabView />}
          {currentView === 'SETTINGS' && <SettingsView />}
        </main>
      </div>

      {/* Floating Shadow AI Quick Summon Button */}
      <button
        onClick={() => openModal('AI_ASSISTANT')}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-[#34465D] to-[#233142] text-white flex items-center justify-center shadow-xl shadow-[#34465D]/35 hover:scale-110 active:scale-95 transition-all border-2 border-[#62BFCB]"
        title="Open Shadow AI Emergency Assistant"
      >
        <Sparkles className="w-6 h-6 text-[#62BFCB] animate-pulse" />
      </button>

      {/* Central Modal Container for all 20 Popups */}
      <AllModals />

      {/* Toast Notification Stream */}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <MeshProvider>
        <AlertsProvider>
          <ModalProvider>
            <AppContent />
          </ModalProvider>
        </AlertsProvider>
      </MeshProvider>
    </AuthProvider>
  );
}

export default App;
