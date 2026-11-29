import React, { useEffect, useRef, useState } from 'react';
import { 
  MapPin, 
  Layers, 
  Plus, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Radio, 
  Info,
  Maximize2,
  HardDriveDownload
} from 'lucide-react';
import L from 'leaflet';
import { useAlerts } from '../../context/AlertsContext';
import { useMesh } from '../../context/MeshContext';
import { useModal } from '../../context/ModalContext';
import { SafeZonePoint, SOSAlert, PeerNode } from '../../types';

interface RescueMapViewProps {
  onOpenOfflineManager?: () => void;
}

export const RescueMapView: React.FC<RescueMapViewProps> = ({ onOpenOfflineManager }) => {
  const { safeZones, sosAlerts } = useAlerts();
  const { peers } = useMesh();
  const { openModal } = useModal();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Filters
  const [filterSafe, setFilterSafe] = useState(true);
  const [filterDanger, setFilterDanger] = useState(true);
  const [filterSOS, setFilterSOS] = useState(true);
  const [filterPeers, setFilterPeers] = useState(true);

  const [selectedMarker, setSelectedMarker] = useState<any>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy existing instance if already created
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    // Default center: Central Disaster Staging Area (Delhi Sector)
    const centerLat = 28.6139;
    const centerLng = 77.2090;

    const map = L.map(mapContainerRef.current, {
      center: [centerLat, centerLng],
      zoom: 13,
      zoomControl: true,
    });
    leafletMapRef.current = map;

    // OpenStreetMap offline-compatible vector tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors | Shadow Network Offline Mesh'
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // Update markers when safeZones, SOS, or peers change
  useEffect(() => {
    const map = leafletMapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    // Custom SVG Icon Helper adhering strictly to color rules
    const createCustomIcon = (color: string, label: string) => {
      return L.divIcon({
        className: 'custom-mesh-marker',
        html: `
          <div style="
            background-color: ${color};
            color: white;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid white;
            box-shadow: 0 4px 10px rgba(52, 70, 93, 0.35);
            font-size: 11px;
            font-weight: 800;
          ">
            ${label}
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });
    };

    // 1. SAFE ZONES (GREEN)
    if (filterSafe) {
      safeZones
        .filter((z) => z.category === 'SAFE')
        .forEach((zone) => {
          const marker = L.marker([zone.coords.lat, zone.coords.lng], {
            icon: createCustomIcon('#239B62', 'S')
          }).addTo(layer);

          marker.on('click', () => {
            setSelectedMarker({ type: 'SAFE_ZONE', data: zone });
          });
        });
    }

    // 2. DANGER & WARNING ZONES (RED & AMBER)
    if (filterDanger) {
      safeZones
        .filter((z) => z.category === 'DANGER' || z.category === 'WARNING')
        .forEach((zone) => {
          const color = zone.category === 'DANGER' ? '#DC4545' : '#D99A32';
          const label = zone.category === 'DANGER' ? '!' : '?';
          const marker = L.marker([zone.coords.lat, zone.coords.lng], {
            icon: createCustomIcon(color, label)
          }).addTo(layer);

          marker.on('click', () => {
            setSelectedMarker({
              type: zone.category === 'DANGER' ? 'DANGER_ZONE' : 'WARNING_ZONE',
              data: zone
            });
          });
        });
    }

    // 3. ACTIVE SOS ALERTS (RED WITH PULSE)
    if (filterSOS) {
      sosAlerts
        .filter((a) => (a.status === 'ACTIVE' || a.status === 'ASSIGNED') && a.location)
        .forEach((alert) => {
          const marker = L.marker([alert.location!.lat, alert.location!.lng], {
            icon: createCustomIcon('#DC4545', 'SOS')
          }).addTo(layer);

          marker.on('click', () => {
            setSelectedMarker({ type: 'SOS_ALERT', data: alert });
          });
        });
    }

    // 4. MESH PEERS (CYAN)
    if (filterPeers) {
      peers
        .filter((p) => p.coords)
        .forEach((peer) => {
          const marker = L.marker([peer.coords!.lat, peer.coords!.lng], {
            icon: createCustomIcon('#62BFCB', 'P')
          }).addTo(layer);

          marker.on('click', () => {
            setSelectedMarker({ type: 'PEER_NODE', data: peer });
          });
        });
    }
  }, [safeZones, sosAlerts, peers, filterSafe, filterDanger, filterSOS, filterPeers]);

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto h-[calc(100vh-5rem)] flex flex-col">
      {/* Map Control Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
            Emergency Rescue & Safety Map
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Offline-capable geospatial intelligence. Verified shelters, danger perimeters, and SOS triage coordinates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenOfflineManager && (
            <button
              onClick={onOpenOfflineManager}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EAF0F6] text-[#34465D] hover:bg-[#DCE7F2] border border-[#6686A8]/30 flex items-center gap-1.5 transition-colors"
            >
              <HardDriveDownload className="w-4 h-4 text-[#6686A8]" />
              <span>Offline Map Manager</span>
            </button>
          )}

          <button
            onClick={() => openModal('EMERGENCY_REPORT_SUBMIT')}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 text-[#62BFCB]" />
            <span>Submit Hazard / Shelter Report</span>
          </button>
        </div>
      </div>

      {/* Map Filters & Strict Color Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-white rounded-2xl border border-[#E5E9ED] shadow-sm text-xs font-medium text-[#34465D]">
        {/* Filter Checkboxes */}
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filterSafe}
              onChange={(e) => setFilterSafe(e.target.checked)}
              className="w-4 h-4 accent-[#239B62]"
            />
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#239B62]" /> Safe Zones & Shelters
            </span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filterDanger}
              onChange={(e) => setFilterDanger(e.target.checked)}
              className="w-4 h-4 accent-[#DC4545]"
            />
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC4545]" /> Danger & Hazards
            </span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filterSOS}
              onChange={(e) => setFilterSOS(e.target.checked)}
              className="w-4 h-4 accent-[#DC4545]"
            />
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC4545] animate-ping" /> Distress SOS
            </span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filterPeers}
              onChange={(e) => setFilterPeers(e.target.checked)}
              className="w-4 h-4 accent-[#62BFCB]"
            />
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#62BFCB]" /> Mesh Peers
            </span>
          </label>
        </div>

        {/* Color Legend Standard */}
        <div className="hidden lg:flex items-center gap-3 text-[11px] font-semibold text-[#6686A8]">
          <span className="text-[#239B62]">GREEN = SAFE</span>
          <span className="text-[#DC4545]">RED = DANGER / SOS</span>
          <span className="text-[#D99A32]">AMBER = WARNING</span>
          <span className="text-[#62BFCB]">CYAN = NETWORK PEERS</span>
        </div>
      </div>

      {/* Map Canvas and Selected Marker Inspector Panel */}
      <div className="flex-1 relative rounded-3xl overflow-hidden border border-[#E5E9ED] shadow-sm bg-white min-h-[450px]">
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Floating Detail Overlay Popup when Marker Clicked */}
        {selectedMarker && (
          <div className="absolute bottom-5 right-5 z-20 w-80 bg-white/95 backdrop-blur-md rounded-2xl border border-[#E5E9ED] shadow-2xl p-4 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E9ED]">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selectedMarker.data.category === 'SAFE'
                    ? 'bg-[#E8F5E9] text-[#239B62]'
                    : selectedMarker.data.category === 'DANGER' || selectedMarker.type === 'SOS_ALERT'
                    ? 'bg-[#FFEBEE] text-[#DC4545]'
                    : 'bg-[#FFF8E1] text-[#D99A32]'
                }`}
              >
                {selectedMarker.type.replace('_', ' ')}
              </span>
              <button
                onClick={() => setSelectedMarker(null)}
                className="text-[#6686A8] hover:text-[#34465D] text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-2.5 space-y-1.5 text-xs">
              <h4 className="font-bold text-[#34465D] text-sm">
                {selectedMarker.data.name || selectedMarker.data.id || 'Marker Details'}
              </h4>
              <p className="text-[#6686A8]">
                {selectedMarker.data.description || selectedMarker.data.message}
              </p>
              {selectedMarker.data.coords && (
                <p className="text-[10px] font-mono text-[#6686A8]">
                  GPS: {selectedMarker.data.coords.lat.toFixed(4)}, {selectedMarker.data.coords.lng.toFixed(4)}
                </p>
              )}
            </div>

            <button
              onClick={() => {
                if (selectedMarker.type === 'SOS_ALERT') {
                  openModal('SOS_DETAILS', selectedMarker.data);
                } else if (selectedMarker.type === 'SAFE_ZONE') {
                  openModal('SAFE_ZONE_DETAILS', selectedMarker.data);
                } else {
                  openModal('DANGER_ZONE_DETAILS', selectedMarker.data);
                }
              }}
              className="w-full py-2 rounded-xl bg-[#34465D] text-white font-bold text-xs hover:bg-[#233142] transition-colors"
            >
              Open Full Intelligence Sheet
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
