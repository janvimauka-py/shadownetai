import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Search, 
  ExternalLink, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Radio, 
  Clock, 
  Filter, 
  Layers, 
  Activity, 
  MapPin, 
  CheckCheck,
  Building2
} from 'lucide-react';
import { 
  OfficialAlert, 
  DisasterCategory, 
  AlertSeverity, 
  INDIAN_STATES_REGISTRY 
} from '../../types/indiaIntelligence';
import { indiaDataBackend } from '../../services/indiaDataBackend';
import { useModal } from '../../context/ModalContext';

export const NationalAlertCentreView: React.FC = () => {
  const { showToast } = useModal();
  const [dataMode, setDataMode] = useState<'REAL' | 'DEMO'>(() => indiaDataBackend.getDataMode());
  const [alerts, setAlerts] = useState<OfficialAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sources, setSources] = useState(() => indiaDataBackend.getSourcesStatus());

  // Filters
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadAlerts = async (mode: 'REAL' | 'DEMO', force = false) => {
    setIsLoading(true);
    try {
      let data: OfficialAlert[] = [];
      if (mode === 'REAL') {
        data = force ? await indiaDataBackend.fetchRealIndianAlerts() : indiaDataBackend.getCachedRealAlerts();
        if (data.length === 0) data = await indiaDataBackend.fetchRealIndianAlerts();
      } else {
        data = indiaDataBackend.getDemonstrationAlerts();
      }
      setAlerts(data);
      setSources(indiaDataBackend.getSourcesStatus());
      if (force) {
        showToast({
          title: 'Alert Centre Synced',
          description: `Loaded ${data.length} verified government alerts.`,
          type: 'SAFE'
        });
      }
    } catch {
      showToast({ title: 'Sync Error', description: 'Using cached alerts.', type: 'WARNING' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts(dataMode, false);
  }, [dataMode]);

  const handleModeChange = (mode: 'REAL' | 'DEMO') => {
    setDataMode(mode);
    indiaDataBackend.setDataMode(mode);
    loadAlerts(mode, true);
  };

  const filteredAlerts = alerts.filter((a) => {
    if (stateFilter !== 'ALL' && a.stateCode !== stateFilter) return false;
    if (categoryFilter !== 'ALL' && a.category !== categoryFilter) return false;
    if (severityFilter !== 'ALL' && a.severity !== severityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.stateName.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.affectedDistricts.some(d => d.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const criticalCount = alerts.filter(a => a.severity === 'CRITICAL_RED').length;
  const warningCount = alerts.filter(a => a.severity === 'ALERT_ORANGE' || a.severity === 'WARNING_YELLOW').length;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF0F6] text-[#34465D] text-xs font-bold mb-1 border border-[#62BFCB]/40">
            <Activity className="w-3.5 h-3.5 text-[#62BFCB]" />
            <span>NATIONAL EARLY WARNING DISPATCH DESK</span>
          </div>
          <h1 className="text-2xl font-black text-[#34465D] tracking-tight">
            Live National Alert Centre
          </h1>
          <p className="text-xs text-[#6686A8] mt-0.5">
            Unified emergency bulletins aggregated from NDMA SACHET, IMD, CWC, INCOIS, NCS, GSI and ISRO NRSC.
          </p>
        </div>

        {/* Real vs Demo Mode Selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 bg-white rounded-2xl border border-[#E5E9ED] shadow-sm text-xs font-bold">
            <button
              onClick={() => handleModeChange('REAL')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                dataMode === 'REAL' ? 'bg-[#34465D] text-white shadow-sm' : 'text-[#6686A8] hover:text-[#34465D]'
              }`}
            >
              REAL DATA MODE
            </button>
            <button
              onClick={() => handleModeChange('DEMO')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                dataMode === 'DEMO' ? 'bg-[#D99A32] text-white shadow-sm' : 'text-[#6686A8] hover:text-[#34465D]'
              }`}
            >
              DEMO MODE
            </button>
          </div>

          <button
            onClick={() => loadAlerts(dataMode, true)}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#34465D] text-white hover:bg-[#233142] flex items-center gap-1.5 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#62BFCB] ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Refreshing...' : 'Refresh All Sources'}</span>
          </button>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-[#6686A8] uppercase">Total Active Bulletins</p>
          <p className="text-3xl font-black text-[#34465D]">{alerts.length}</p>
          <p className="text-xs text-[#239B62] font-semibold">Across 36 States & UTs</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-[#DC4545] uppercase">Critical Red Warnings</p>
          <p className="text-3xl font-black text-[#DC4545]">{criticalCount}</p>
          <p className="text-xs text-[#DC4545] font-semibold">Immediate Action Required</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-[#D99A32] uppercase">Advisories & Watches</p>
          <p className="text-3xl font-black text-[#D99A32]">{warningCount}</p>
          <p className="text-xs text-[#D99A32] font-semibold">Pre-Cautionary Monitoring</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5E9ED] shadow-sm space-y-1">
          <p className="text-[11px] font-bold text-[#62BFCB] uppercase">Connected Agencies</p>
          <p className="text-3xl font-black text-[#62BFCB]">{sources.length}</p>
          <p className="text-xs text-[#6686A8] font-semibold">IMD, NDMA, CWC, INCOIS...</p>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-[#E5E9ED] shadow-sm text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-2">
          {/* State Filter */}
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="p-2 rounded-xl border border-[#E5E9ED] bg-[#F4F5F3] text-[#34465D] font-bold focus:outline-none"
          >
            <option value="ALL">All States & Union Territories</option>
            {INDIAN_STATES_REGISTRY.map((st) => (
              <option key={st.code} value={st.code}>
                {st.name} ({st.code})
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="p-2 rounded-xl border border-[#E5E9ED] bg-[#F4F5F3] text-[#34465D] font-bold focus:outline-none"
          >
            <option value="ALL">All Disaster Categories</option>
            <option value="WEATHER_RAINFALL">Weather & Rainfall</option>
            <option value="FLOOD">Flood (CWC)</option>
            <option value="CYCLONE_COASTAL">Cyclone & Coastal (IMD/INCOIS)</option>
            <option value="EARTHQUAKE">Earthquake (NCS)</option>
            <option value="LANDSLIDE">Landslide (GSI)</option>
            <option value="FOREST_FIRE">Forest Fire (ISRO NDEM)</option>
          </select>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="p-2 rounded-xl border border-[#E5E9ED] bg-[#F4F5F3] text-[#34465D] font-bold focus:outline-none"
          >
            <option value="ALL">All Severity Levels</option>
            <option value="CRITICAL_RED">Critical Red Warning</option>
            <option value="ALERT_ORANGE">Orange Alert</option>
            <option value="WARNING_YELLOW">Yellow Advisory</option>
            <option value="WATCH_GREEN">Green Watch</option>
          </select>
        </div>

        {/* Keyword Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-[#6686A8] absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search districts, keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E5E9ED] bg-[#F4F5F3] text-xs focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="py-20 text-center rounded-3xl bg-white border border-[#E5E9ED] p-8 text-[#6686A8] text-xs space-y-2">
            <CheckCircle2 className="w-8 h-8 text-[#239B62] mx-auto" />
            <p className="font-bold text-sm text-[#34465D]">No Active Severe Alerts for Selected Filter</p>
            <p>
              {dataMode === 'REAL'
                ? 'All connected national monitoring sensors report baseline conditions in this sector.'
                : 'No demonstration events match this criteria.'}
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-6 rounded-3xl bg-white border shadow-sm transition-all space-y-4 ${
                alert.severity === 'CRITICAL_RED'
                  ? 'border-[#DC4545]/40 hover:shadow-glow-danger'
                  : alert.severity === 'ALERT_ORANGE'
                  ? 'border-[#D99A32]/40'
                  : 'border-[#E5E9ED]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        alert.severity === 'CRITICAL_RED'
                          ? 'bg-[#DC4545] text-white'
                          : alert.severity === 'ALERT_ORANGE'
                          ? 'bg-[#D99A32] text-white'
                          : 'bg-[#239B62] text-white'
                      }`}
                    >
                      {alert.severity.replace(/_/g, ' ')}
                    </span>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF0F6] text-[#34465D] border border-[#D3DAE2]">
                      {alert.category}
                    </span>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white text-[#6686A8] border border-[#D3DAE2]">
                      {alert.stateName} ({alert.stateCode})
                    </span>

                    {alert.isDemoData && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D99A32] text-white">
                        [DEMO DATA - NOT REAL ADVISORY]
                      </span>
                    )}
                  </div>

                  <h3 className="font-black text-base text-[#34465D] mt-1">{alert.title}</h3>
                </div>

                <a
                  href={alert.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#F4F5F3] hover:bg-[#EAF0F6] border border-[#E5E9ED] text-xs font-bold text-[#34465D] flex items-center gap-1.5 transition-colors self-start shrink-0"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#62BFCB]" />
                </a>
              </div>

              <p className="text-xs text-[#34465D] leading-relaxed whitespace-pre-wrap">{alert.description}</p>

              {alert.instructions && alert.instructions.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#F4F5F3] border border-[#E5E9ED] space-y-1 text-xs">
                  <p className="font-bold text-[#34465D]">Civil Defense Protocol:</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-[#6686A8]">
                    {alert.instructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-[#E5E9ED] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#6686A8]">
                <span>
                  Issuing Authority: <b className="text-[#34465D]">{alert.authorityFullName}</b>
                </span>
                <span>
                  Districts: <b className="text-[#34465D]">{alert.affectedDistricts.join(', ')}</b>
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Published: {new Date(alert.publishedAt).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Connected National Data Sources Transparency Console */}
      <div className="p-6 rounded-3xl bg-white border border-[#E5E9ED] shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#62BFCB]" />
          <h3 className="font-bold text-sm text-[#34465D] uppercase tracking-wider">
            Connected Government Data Sources Transparency Matrix
          </h3>
        </div>
        <p className="text-xs text-[#6686A8]">
          Status and authorized interfaces of connected national meteorological, hydrological, and seismic agencies:
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9ED] text-[#6686A8] text-[10px] uppercase">
                <th className="pb-2">Agency / Source</th>
                <th className="pb-2">Parent Ministry</th>
                <th className="pb-2">Data Interface Type</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Direct Official Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9ED]">
              {sources.map((src) => (
                <tr key={src.id} className="hover:bg-[#F4F5F3]/50">
                  <td className="py-2.5 font-bold text-[#34465D]">{src.name}</td>
                  <td className="py-2.5 text-[#6686A8]">{src.agency}</td>
                  <td className="py-2.5 font-mono text-[10px] text-[#6686A8]">{src.dataType}</td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#239B62] border border-[#239B62]/30">
                      {src.connectionState}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <a
                      href={src.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#62BFCB] hover:underline font-bold inline-flex items-center gap-1"
                    >
                      <span>Open Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
