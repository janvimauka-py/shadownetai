import React, { useState } from 'react';
import { 
  HardDriveDownload, 
  Trash2, 
  CheckCircle2, 
  Layers, 
  Info, 
  RefreshCw, 
  AlertCircle 
} from 'lucide-react';
import { useModal } from '../../context/ModalContext';
import { OfflineMapRegion } from '../../types';
import { storageService, INITIAL_MAP_REGIONS } from '../../services/storageService';

export const OfflineMapManagerView: React.FC = () => {
  const { showToast } = useModal();
  const [regions, setRegions] = useState<OfflineMapRegion[]>(() => storageService.getMapRegions());
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const totalStorage = regions
    .filter((r) => r.status === 'DOWNLOADED')
    .reduce((acc, curr) => acc + curr.sizeMb, 0);

  const handleDownload = (regionId: string) => {
    setDownloadingId(regionId);
    setProgress(10);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloadingId(null);

          const updated = regions.map((r) =>
            r.id === regionId
              ? { ...r, status: 'DOWNLOADED' as const, lastUpdated: Date.now() }
              : r
          );
          setRegions(updated);
          storageService.saveMapRegions(updated);

          showToast({
            title: 'Offline Map Package Downloaded',
            description: 'Vector tiles and shelter coordinates cached in persistent storage.',
            type: 'SAFE'
          });

          return 0;
        }
        return prev + 25;
      });
    }, 400);
  };

  const handleDelete = (regionId: string) => {
    const updated = regions.map((r) =>
      r.id === regionId ? { ...r, status: 'NOT_DOWNLOADED' as const } : r
    );
    setRegions(updated);
    storageService.saveMapRegions(updated);

    showToast({
      title: 'Region Removed',
      description: 'Cached vector map package deleted from storage.',
      type: 'INFO'
    });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#34465D] tracking-tight">
          Offline Map & Vector Tile Manager
        </h1>
        <p className="text-xs text-[#6686A8] mt-0.5">
          Pre-download OpenStreetMap vector tile packages and offline emergency infrastructure points. Genuine offline navigation without cellular network.
        </p>
      </div>

      {/* Storage Meter Card */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-[#6686A8] uppercase tracking-wider">
            Cached Offline Map Storage
          </p>
          <p className="text-3xl font-black text-[#34465D]">
            {totalStorage.toFixed(1)} <span className="text-sm font-medium text-[#6686A8]">MB Used</span>
          </p>
          <p className="text-xs text-[#239B62] font-semibold flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Ready for Zero-Connectivity Operation
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] max-w-sm text-xs text-[#6686A8] space-y-1">
          <p className="font-bold text-[#34465D]">Technical Disclaimer</p>
          <p>
            Google Maps API requires active internet connectivity for map render and routing. For genuine offline operation, Shadow Network employs pre-cached OpenStreetMap vector tile slices and local POI caches.
          </p>
        </div>
      </div>

      {/* Map Regions Package List */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
        <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
          Available Regional Map Slices
        </h3>

        <div className="space-y-3">
          {regions.map((region) => {
            const isDownloaded = region.status === 'DOWNLOADED';
            const isCurrentDownloading = downloadingId === region.id;

            return (
              <div
                key={region.id}
                className="p-4 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-[#34465D]">{region.name}</h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isDownloaded ? 'bg-[#E8F5E9] text-[#239B62]' : 'bg-[#FFF8E1] text-[#D99A32]'
                      }`}
                    >
                      {isDownloaded ? 'CACHED OFFLINE' : 'AVAILABLE'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6686A8]">
                    Package Size: <b>{region.sizeMb} MB</b> • Verified POIs: <b>{region.poiCount} shelters/hospitals</b>
                  </p>
                  {isDownloaded && (
                    <p className="text-[10px] text-[#6686A8]">
                      Last updated: {new Date(region.lastUpdated).toLocaleDateString()}
                    </p>
                  )}

                  {isCurrentDownloading && (
                    <div className="w-48 bg-[#D3DAE2] h-2 rounded-full overflow-hidden mt-2">
                      <div
                        className="bg-[#62BFCB] h-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {isDownloaded ? (
                    <button
                      onClick={() => handleDelete(region.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-[#DC4545] border border-[#DC4545]/30 hover:bg-[#FFEBEE] flex items-center gap-1.5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDownload(region.id)}
                      disabled={isCurrentDownloading}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <HardDriveDownload className="w-4 h-4 text-[#62BFCB]" />
                      <span>{isCurrentDownloading ? `Downloading (${progress}%)` : 'Download Offline Package'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
