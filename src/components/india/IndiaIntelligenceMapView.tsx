import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  ShieldAlert, 
  MapPin, 
  Search, 
  RefreshCw, 
  Filter, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Layers, 
  Radio, 
  CloudRain, 
  Waves, 
  Wind, 
  Flame, 
  Mountain, 
  Activity,
  Info
} from 'lucide-react';
import { 
  OfficialAlert, 
  DisasterCategory, 
  AlertSeverity, 
  IndianState, 
  INDIAN_STATES_REGISTRY 
} from '../../types/indiaIntelligence';
import { indiaDataBackend } from '../../services/indiaDataBackend';
import { GeoapifyService, GeoapifyPlace } from '../../services/geoapifyService';
import { useModal } from '../../context/ModalContext';

export const IndiaIntelligenceMapView: React.FC = () => {
  const { showToast } = useModal();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const alertsLayerRef = useRef<L.LayerGroup | null>(null);
  const statesLayerRef = useRef<L.LayerGroup | null>(null);
  const placesLayerRef = useRef<L.LayerGroup | null>(null);

  // Geoapify Live Emergency Facilities
  const [nearbyFacilities, setNearbyFacilities] = useState<GeoapifyPlace[]>([]);
  const [isScanningFacilities, setIsScanningFacilities] = useState(false);

  // Mode state: REAL DATA vs DEMO
  const [dataMode, setDataMode] = useState<'REAL' | 'DEMO'>(() => indiaDataBackend.getDataMode());
  const [alerts, setAlerts] = useState<OfficialAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(indiaDataBackend.getLastFetchTime());

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [showOfficialOnly, setShowOfficialOnly] = useState(true);

  // Selected State / Marker Details
  const [selectedState, setSelectedState] = useState<IndianState | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<OfficialAlert | null>(null);

  // Load Alerts
  const loadAlerts = async (mode: 'REAL' | 'DEMO', forceRefresh = false) => {
    setIsLoading(true);
    try {
      let fetched: OfficialAlert[] = [];
      if (mode === 'REAL') {
        if (forceRefresh) {
          fetched = await indiaDataBackend.fetchRealIndianAlerts();
        } else {
          fetched = indiaDataBackend.getCachedRealAlerts();
          if (fetched.length === 0) {
            fetched = await indiaDataBackend.fetchRealIndianAlerts();
          }
        }
      } else {
        fetched = indiaDataBackend.getDemonstrationAlerts();
      }

      setAlerts(fetched);
      setLastUpdated(Date.now());
      if (forceRefresh) {
        showToast({
          title: mode === 'REAL' ? 'National Feeds Synchronized' : 'Demo Alerts Loaded',
          description: `Retrieved ${fetched.length} alerts from official authorized interfaces.`,
          type: 'SAFE'
        });
      }
    } catch (e: any) {
      showToast({
        title: 'Connection Issue',
        description: 'Unable to reach live feeds. Using cached telemetry.',
        type: 'WARNING'
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts(dataMode, false);
  }, [dataMode]);

  const handleModeToggle = (newMode: 'REAL' | 'DEMO') => {
    setDataMode(newMode);
    indiaDataBackend.setDataMode(newMode);
    loadAlerts(newMode, true);
  };

  // Initialize Leaflet Map Centered on India
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    // Centered on geographic heart of India: Lat 22.8, Lng 82.0
    const map = L.map(mapContainerRef.current, {
      center: [22.8, 82.0],
      zoom: 5,
      zoomControl: true,
      minZoom: 4,
      maxZoom: 18
    });
    leafletMapRef.current = map;

    // Geoapify High-Resolution Emergency Vector / Tile Layer
    const tileUrl = GeoapifyService.getTileLayerUrl('osm-bright');
    L.tileLayer(tileUrl, {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap | &copy; Geoapify | India Intelligence Engine (NDMA, IMD, CWC, INCOIS)'
    }).addTo(map);

    statesLayerRef.current = L.layerGroup().addTo(map);
    alertsLayerRef.current = L.layerGroup().addTo(map);
    placesLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // Render State Nodes & Boundaries
  useEffect(() => {
    const map = leafletMapRef.current;
    const statesLayer = statesLayerRef.current;
    if (!map || !statesLayer) return;

    statesLayer.clearLayers();

    INDIAN_STATES_REGISTRY.forEach((st) => {
      // Find if state has active alerts
      const stateAlerts = alerts.filter(a => a.stateCode === st.code);
      const hasCritical = stateAlerts.some(a => a.severity === 'CRITICAL_RED');
      const hasWarning = stateAlerts.length > 0;

      const markerColor = hasCritical ? '#DC4545' : hasWarning ? '#D99A32' : '#6686A8';

      const stateIcon = L.divIcon({
        className: 'custom-state-node',
        html: `
          <div style="
            background: white;
            border: 2px solid ${markerColor};
            color: #34465D;
            padding: 2px 6px;
            border-radius: 8px;
            font-size: 10px;
            font-weight: 700;
            white-space: nowrap;
            box-shadow: 0 2px 8px rgba(52, 70, 93, 0.15);
            display: flex;
            align-items: center;
            gap: 4px;
          ">
            <span style="width: 6px; height: 6px; border-radius: 50%; background: ${markerColor}; ${hasCritical ? 'animation: ping 1.5s infinite;' : ''}"></span>
            <span>${st.code}</span>
            ${stateAlerts.length > 0 ? `<span style="background: ${markerColor}; color: white; padding: 0 4px; border-radius: 4px; font-size: 9px;">${stateAlerts.length}</span>` : ''}
          </div>
        `,
        iconSize: [40, 20],
        iconAnchor: [20, 10]
      });

      const marker = L.marker([st.lat, st.lng], { icon: stateIcon }).addTo(statesLayer);

      marker.on('click', () => {
        setSelectedState(st);
        setSelectedAlert(null);
        map.setView([st.lat, st.lng], 7, { animate: true });
      });
    });
  }, [alerts]);

  // Render Alert Markers
  useEffect(() => {
    const map = leafletMapRef.current;
    const alertsLayer = alertsLayerRef.current;
    if (!map || !alertsLayer) return;

    alertsLayer.clearLayers();

    const filtered = alerts.filter((a) => {
      if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
      if (selectedSeverity !== 'ALL' && a.severity !== selectedSeverity) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.stateName.toLowerCase().includes(q) ||
          a.affectedDistricts.some(d => d.toLowerCase().includes(q))
        );
      }
      return true;
    });

    filtered.forEach((alert) => {
      const getSeverityColor = (sev: AlertSeverity) => {
        switch (sev) {
          case 'CRITICAL_RED': return '#DC4545';
          case 'ALERT_ORANGE': return '#D99A32';
          case 'WARNING_YELLOW': return '#E6A100';
          default: return '#239B62';
        }
      };

      const color = getSeverityColor(alert.severity);

      const alertIcon = L.divIcon({
        className: 'custom-alert-marker',
        html: `
          <div style="
            background-color: ${color};
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid white;
            box-shadow: 0 0 16px ${color}88;
            font-size: 11px;
            font-weight: 800;
          ">
            ${alert.category === 'WEATHER_RAINFALL' ? '🌧' :
              alert.category === 'FLOOD' ? '🌊' :
              alert.category === 'CYCLONE_COASTAL' ? '🌀' :
              alert.category === 'EARTHQUAKE' ? '⚡' :
              alert.category === 'LANDSLIDE' ? '⛰' : '🔥'}
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const marker = L.marker([alert.lat, alert.lng], { icon: alertIcon }).addTo(alertsLayer);

      marker.on('click', () => {
        setSelectedAlert(alert);
        // Find state
        const matched = INDIAN_STATES_REGISTRY.find(s => s.code === alert.stateCode);
        if (matched) setSelectedState(matched);
      });
    });
  }, [alerts, selectedCategory, selectedSeverity, searchQuery]);

  // Render Geoapify Real Nearby Hospitals / Emergency Facilities
  useEffect(() => {
    const map = leafletMapRef.current;
    const placesLayer = placesLayerRef.current;
    if (!map || !placesLayer) return;

    placesLayer.clearLayers();

    nearbyFacilities.forEach((place) => {
      const placeIcon = L.divIcon({
        className: 'custom-geoapify-place-marker',
        html: `
          <div style="
            background-color: #239B62;
            color: white;
            width: 26px;
            height: 26px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid white;
            box-shadow: 0 4px 10px rgba(35, 155, 98, 0.5);
            font-size: 11px;
            font-weight: 800;
          ">
            🏥
          </div>
        `,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      const marker = L.marker([place.lat, place.lng], { icon: placeIcon }).addTo(placesLayer);
      marker.bindPopup(`
        <div style="font-size: 11px; font-family: sans-serif; line-height: 1.4;">
          <b style="color: #34465D; font-size: 12px;">${place.name}</b><br/>
          <span style="color: #239B62; font-weight: 700;">Verified Emergency Facility (Geoapify)</span><br/>
          <span style="color: #6686A8;">${place.address}</span>
        </div>
      `);
    });
  }, [nearbyFacilities]);

  const handleScanFacilities = async (st: IndianState) => {
    setIsScanningFacilities(true);
    try {
      const places = await GeoapifyService.fetchNearbyEmergencyFacilities(st.lat, st.lng, 15000);
      setNearbyFacilities(places);
      showToast({
        title: 'Geoapify Places Query Active',
        description: `Discovered ${places.length} verified hospitals & clinics near ${st.capital}.`,
        type: 'SAFE'
      });
    } catch {
      showToast({ title: 'Places Query Error', description: 'Could not fetch places.', type: 'WARNING' });
    } finally {
      setIsScanningFacilities(false);
    }
  };

  const handleStateSelect = (st: IndianState) => {
    setSelectedState(st);
    setSelectedAlert(null);
    if (leafletMapRef.current) {
      leafletMapRef.current.setView([st.lat, st.lng], 7, { animate: true });
    }
  };

  const selectedStateAlerts = selectedState
    ? alerts.filter(a => a.stateCode === selectedState.code || a.stateCode === 'PAN_INDIA')
    : [];

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      {/* Top Header & National Feeds Health Status */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#239B62] animate-pulse" />
            <span className="text-[11px] font-bold tracking-wider text-[#6686A8] uppercase">
              Real-Time National Disaster Intelligence Platform
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#34465D] tracking-tight">
            India Disaster Intelligence Map
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Verified bulletins from NDMA SACHET, IMD Mausam, CWC Flood Forecasting, INCOIS, NCS & GSI.
          </p>
        </div>

        {/* Real Mode vs Demo Mode Selector & Refresh */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center p-1 bg-white rounded-2xl border border-[#E5E9ED] shadow-sm text-xs font-bold">
            <button
              onClick={() => handleModeToggle('REAL')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                dataMode === 'REAL'
                  ? 'bg-[#34465D] text-white shadow-sm'
                  : 'text-[#6686A8] hover:text-[#34465D]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#239B62]" />
              <span>REAL DATA MODE</span>
            </button>
            <button
              onClick={() => handleModeToggle('DEMO')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                dataMode === 'DEMO'
                  ? 'bg-[#D99A32] text-white shadow-sm'
                  : 'text-[#6686A8] hover:text-[#34465D]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white" />
              <span>DEMO MODE</span>
            </button>
          </div>

          <button
            onClick={() => loadAlerts(dataMode, true)}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] flex items-center gap-1.5 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#62BFCB] ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Syncing...' : 'Sync National Feeds'}</span>
          </button>
        </div>
      </div>

      {/* Mode Transparency Banner */}
      <div
        className={`px-4 py-2.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
          dataMode === 'REAL'
            ? 'bg-[#E8F5E9] border-[#239B62]/40 text-[#1B5E20]'
            : 'bg-[#FFF8E1] border-[#D99A32]/40 text-[#B7791F]'
        }`}
      >
        <div className="flex items-center gap-2">
          {dataMode === 'REAL' ? (
            <CheckCircle2 className="w-4 h-4 text-[#239B62] shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#D99A32] shrink-0" />
          )}
          <span className="font-semibold">
            {dataMode === 'REAL'
              ? 'REAL DATA MODE ACTIVE: Displaying live alerts retrieved directly from authorized government data sources. Zero fabricated alerts.'
              : 'DEMO MODE ACTIVE: Displaying structured demonstration disaster scenarios for academic presentations. All records tagged with [DEMO DATA].'}
          </span>
        </div>

        {lastUpdated && (
          <span className="text-[10px] font-mono opacity-80 shrink-0">
            Last Checked: {new Date(lastUpdated).toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Map Control & Disaster Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white rounded-2xl border border-[#E5E9ED] shadow-sm text-xs font-medium text-[#34465D]">
        {/* Category Layer Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {[
            { id: 'ALL', label: 'All Warnings', icon: Layers },
            { id: 'WEATHER_RAINFALL', label: 'Rain & Weather', icon: CloudRain },
            { id: 'FLOOD', label: 'River Flood (CWC)', icon: Waves },
            { id: 'CYCLONE_COASTAL', label: 'Cyclone & Ocean', icon: Wind },
            { id: 'EARTHQUAKE', label: 'Earthquake (NCS)', icon: Activity },
            { id: 'LANDSLIDE', label: 'Landslide (GSI)', icon: Mountain },
            { id: 'FOREST_FIRE', label: 'Forest Fire (ISRO)', icon: Flame },
          ].map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#34465D] text-white shadow-sm'
                    : 'bg-[#F4F5F3] text-[#6686A8] hover:text-[#34465D]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#62BFCB]' : ''}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* State / District Search Input */}
        <div className="relative shrink-0 w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[#6686A8] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search state, district, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[#E5E9ED] text-xs bg-[#F4F5F3] focus:bg-white focus:outline-none focus:border-[#62BFCB]"
          />
        </div>
      </div>

      {/* Main Interactive Map & Regional Inspector Split */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[480px]">
        {/* Map View Canvas (8 Columns) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E5E9ED] shadow-sm relative overflow-hidden flex flex-col">
          <div ref={mapContainerRef} className="w-full h-full min-h-[420px]" />

          {/* Quick Map Legend Overlay */}
          <div className="absolute bottom-4 left-4 z-20 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-[#E5E9ED] shadow-md text-[10px] font-bold text-[#34465D] flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC4545]" /> Red (Severe)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D99A32]" /> Orange (Alert)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E6A100]" /> Yellow (Advisory)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#239B62]" /> Green (Watch)
            </span>
          </div>
        </div>

        {/* Regional Intelligence & Alert Inspector Panel (4 Columns) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E5E9ED] shadow-sm p-5 flex flex-col overflow-hidden h-full">
          <div className="pb-3 border-b border-[#E5E9ED] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#62BFCB]" />
              <h3 className="font-extrabold text-sm text-[#34465D]">
                {selectedState ? `${selectedState.name} (${selectedState.code})` : 'All India Overview'}
              </h3>
            </div>
            {selectedState && (
              <button
                onClick={() => {
                  setSelectedState(null);
                  setSelectedAlert(null);
                  if (leafletMapRef.current) leafletMapRef.current.setView([22.8, 82.0], 5);
                }}
                className="text-[10px] font-bold text-[#62BFCB] hover:underline"
              >
                Reset Zoom
              </button>
            )}
          </div>

          {/* Inspector Content */}
          <div className="flex-1 overflow-y-auto pt-3 space-y-3 pr-1 text-xs">
            {/* If an alert is specifically clicked */}
            {selectedAlert ? (
              <div className="space-y-3">
                <div
                  className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                    selectedAlert.severity === 'CRITICAL_RED'
                      ? 'bg-[#FFEBEE] border-[#DC4545]/40 text-[#B71C1C]'
                      : selectedAlert.severity === 'ALERT_ORANGE'
                      ? 'bg-[#FFF8E1] border-[#D99A32]/40 text-[#B7791F]'
                      : 'bg-[#E8F5E9] border-[#239B62]/40 text-[#1B5E20]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded-full bg-white text-[#34465D] border border-current">
                      {selectedAlert.verificationStatus.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] font-bold">{selectedAlert.category}</span>
                  </div>
                  <h4 className="font-extrabold text-sm leading-snug">{selectedAlert.title}</h4>
                  <p className="text-[11px] opacity-90 leading-relaxed">{selectedAlert.description}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-2 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#6686A8]">Issuing Authority:</span>
                    <span className="font-bold text-[#34465D] text-right">{selectedAlert.authorityFullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6686A8]">Published At:</span>
                    <span className="font-bold text-[#34465D]">{new Date(selectedAlert.publishedAt).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6686A8]">Valid Until:</span>
                    <span className="font-bold text-[#34465D]">{new Date(selectedAlert.expiresAt).toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6686A8]">Affected Districts:</span>
                    <span className="font-bold text-[#34465D]">{selectedAlert.affectedDistricts.join(', ')}</span>
                  </div>
                </div>

                {selectedAlert.instructions && selectedAlert.instructions.length > 0 && (
                  <div className="p-3 rounded-2xl bg-white border border-[#E5E9ED] space-y-1.5">
                    <p className="font-bold text-[11px] text-[#34465D]">Official Civil Defense Directives:</p>
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#6686A8]">
                      {selectedAlert.instructions.map((ins, i) => (
                        <li key={i}>{ins}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 flex items-center gap-2">
                  <a
                    href={selectedAlert.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-xl bg-[#34465D] text-white font-bold text-xs hover:bg-[#233142] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>View Official Government Portal</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#62BFCB]" />
                  </a>
                  <button
                    onClick={() => setSelectedAlert(null)}
                    className="py-2 px-3 rounded-xl bg-[#EAF0F6] text-[#34465D] font-bold text-xs hover:bg-[#DCE7F2]"
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : selectedState ? (
              // State Overview & Alerts in that state
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-1">
                  <p className="text-[10px] text-[#6686A8] uppercase font-bold">State Profile</p>
                  <p className="text-xs font-bold text-[#34465D]">Capital: {selectedState.capital} • Districts: {selectedState.districtsCount}</p>
                  <p className="text-[11px] text-[#6686A8]">Primary Hazards: {selectedState.primaryRisks.join(', ')}</p>
                  <a
                    href={selectedState.sdmaPortal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#62BFCB] hover:underline pt-1"
                  >
                    <span>Visit State SDMA Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  {/* Geoapify Live Hospital & Emergency Places Action */}
                  <div className="pt-2">
                    <button
                      onClick={() => handleScanFacilities(selectedState)}
                      disabled={isScanningFacilities}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#239B62] to-[#1B5E20] text-white font-bold text-[11px] hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <span>🏥 {isScanningFacilities ? 'Querying Geoapify Places...' : `Find Real Hospitals near ${selectedState.capital}`}</span>
                    </button>
                  </div>
                </div>

                {nearbyFacilities.length > 0 && (
                  <div className="p-3 rounded-2xl bg-[#E8F5E9]/50 border border-[#239B62]/30 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#1B5E20]">
                      <span>Real Hospitals in {selectedState.name} ({nearbyFacilities.length})</span>
                      <span className="text-[9px] font-mono bg-white px-1.5 py-0.5 rounded border border-[#239B62]/30">Geoapify</span>
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {nearbyFacilities.map((f) => (
                        <div key={f.id} className="p-2 bg-white rounded-xl border border-[#D3DAE2] text-[10px]">
                          <p className="font-bold text-[#34465D]">{f.name}</p>
                          <p className="text-[#6686A8] truncate">{f.address}</p>
                          {f.distanceMeters && (
                            <p className="text-[#239B62] font-semibold">{(f.distanceMeters / 1000).toFixed(1)} km from center</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="font-bold text-xs text-[#34465D]">
                    Active Bulletins ({selectedStateAlerts.length})
                  </p>

                  {selectedStateAlerts.length === 0 ? (
                    <div className="p-4 text-center rounded-2xl bg-[#E8F5E9]/50 border border-[#239B62]/20 text-[#1B5E20] space-y-1">
                      <CheckCircle2 className="w-5 h-5 mx-auto text-[#239B62]" />
                      <p className="font-bold text-xs">No Active Severe Warnings</p>
                      <p className="text-[10px] opacity-80">
                        {dataMode === 'REAL' ? 'Real IMD/NDMA telemetry indicates normal seasonal weather.' : 'No demonstration events seeded for this sector.'}
                      </p>
                    </div>
                  ) : (
                    selectedStateAlerts.map((a) => (
                      <div
                        key={a.id}
                        onClick={() => setSelectedAlert(a)}
                        className="p-3 rounded-xl border border-[#E5E9ED] hover:bg-[#F4F5F3] cursor-pointer transition-colors space-y-1"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-[11px] text-[#34465D]">{a.title}</span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#34465D] text-white">
                            {a.issuingAuthority}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#6686A8] line-clamp-2">{a.description}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              // Default List: National Active Alerts Summary
              <div className="space-y-2">
                <p className="font-bold text-xs text-[#34465D]">
                  Current Active National Bulletins ({alerts.length})
                </p>

                {alerts.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      setSelectedAlert(a);
                      const matched = INDIAN_STATES_REGISTRY.find(s => s.code === a.stateCode);
                      if (matched) setSelectedState(matched);
                    }}
                    className="p-3 rounded-xl border border-[#E5E9ED] hover:bg-[#F4F5F3] cursor-pointer transition-colors space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[11px] text-[#34465D] truncate">{a.title}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#34465D] text-white shrink-0 ml-1">
                        {a.issuingAuthority}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#6686A8]">{a.stateName} • {new Date(a.publishedAt).toLocaleTimeString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
