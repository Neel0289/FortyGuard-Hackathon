import React, { useState } from 'react';
import Header from '../components/dashboard/Header';
import KpiCards from '../components/dashboard/KpiCards';
import LeftSidebar from '../components/dashboard/LeftSidebar';
import MapContainer from '../components/map/MapContainer';
import EnvironmentalPanel from '../components/dashboard/EnvironmentalPanel';
import SatellitePanel from '../components/dashboard/SatellitePanel';
import StreetViewPanel from '../components/dashboard/StreetViewPanel';
import VulnerabilityScoreCard from '../components/dashboard/VulnerabilityScoreCard';
import BottomAnalytics from '../components/dashboard/BottomAnalytics';
import ResiliencePlanner from '../components/planner/ResiliencePlanner';
import ZoneRankings from '../components/planner/ZoneRankings';
import ScenarioSimulator from '../components/simulator/ScenarioSimulator';
import ReportModal from '../components/reports/ReportModal';
import ClimateCopilot from '../components/copilot/ClimateCopilot';
import { api } from '../services/api';
import { Sparkles, Layers, X, ChevronRight, Play } from 'lucide-react';

export default function MapPage() {
  const [selectedPolygonFeature, setSelectedPolygonFeature] = useState(null);
  const [polygonAreaSqMi, setPolygonAreaSqMi] = useState(0);

  const [analyticMode, setAnalyticMode] = useState('temperature');
  const [filterType, setFilterType] = useState(1);
  const [activeTab, setActiveTab] = useState('overview'); // overview, rankings, planner, simulator
  const [selectedCity, setSelectedCity] = useState(null);
  const [startDate, setStartDate] = useState('2024-07-15');
  const [startTime, setStartTime] = useState('14:00');

  // Job & Analysis State
  const [currentJob, setCurrentJob] = useState(null);
  const [heatmapGeoJSON, setHeatmapGeoJSON] = useState(null);
  const [summaryStats, setSummaryStats] = useState(null);
  const [tilesGeoJSON, setTilesGeoJSON] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgressMsg, setAnalysisProgressMsg] = useState('');

  // Selected Hotspot Inspection State
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [envData, setEnvData] = useState(null);
  const [satelliteData, setSatelliteData] = useState(null);
  const [streetViewData, setStreetViewData] = useState(null);
  const [aiExplanation, setAiExplanation] = useState(null);
  const [loadingHotspotDetails, setLoadingHotspotDetails] = useState(false);

  // Layers state
  const [activeBaseLayer, setActiveBaseLayer] = useState('light');
  const [activeOverlays, setActiveOverlays] = useState(['boundaries', 'cooling_centers']);

  // Drawers & Modals
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [highlightedZoneIds, setHighlightedZoneIds] = useState([]);

  // Handle Polygon Creation from Map
  const handlePolygonCreated = (feature, sqMi) => {
    setSelectedPolygonFeature(feature);
    setPolygonAreaSqMi(sqMi);
  };

  const handlePolygonCleared = () => {
    setSelectedPolygonFeature(null);
    setPolygonAreaSqMi(0);
    setHeatmapGeoJSON(null);
    setTilesGeoJSON(null);
    setCurrentJob(null);
    setSummaryStats(null);
    setSelectedHotspot(null);
  };

  // Submit FortyGuard Analysis Workflow
  const handleStartAnalysis = async () => {
    if (!selectedPolygonFeature) return;

    setIsAnalyzing(true);
    setAnalysisProgressMsg('Validating polygon & calculating area...');

    try {
      const createRes = await api.createAnalysis({
        polygon_aoi: selectedPolygonFeature,
        date_time: {
          start_date: startDate,
          start_time: startTime,
          filter_type: filterType
        },
        granularity: 100,
        analytic_type: analyticMode
      });

      setCurrentJob(createRes);
      setAnalysisProgressMsg(`Submitted ${createRes.total_tiles} zone request(s) to FortyGuard. Processing...`);

      const jobId = createRes.job_id;
      let isDone = false;
      let polls = 0;

      while (!isDone && polls < 40) {
        await new Promise(r => setTimeout(r, 2000));
        polls++;

        const statusRes = await api.getJobStatus(jobId);
        setCurrentJob(statusRes);
        setAnalysisProgressMsg(statusRes.message);

        if (statusRes.status === 'completed' || statusRes.status === 'partial') {
          isDone = true;
        } else if (statusRes.status === 'failed') {
          throw new Error('FortyGuard job failed');
        }
      }

      const resultsRes = await api.getJobResults(jobId);
      setHeatmapGeoJSON(resultsRes.merged_geojson);
      setSummaryStats(resultsRes.summary_stats);
      setTilesGeoJSON(resultsRes.tiles);

    } catch (e) {
      console.error("Analysis execution error:", e);
      alert(`Analysis failed: ${e.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle Hotspot Feature Click on Map
  const handleFeatureSelect = async ({ props, lat, lon }) => {
    setSelectedHotspot({ props, lat, lon });
    setLoadingHotspotDetails(true);

    try {
      const [envRes, satRes, streetRes] = await Promise.all([
        api.getEnvironmentalParams(lat, lon, { start_date: startDate, start_time: startTime, filter_type: 1 }),
        api.getSatelliteAnalysis(lat, lon),
        api.getStreetViewAnalysis(lat, lon)
      ]);

      setEnvData(envRes);
      setSatelliteData(satRes);
      setStreetViewData(streetRes);
    } catch (e) {
      console.error("Hotspot detail fetch error:", e);
    } finally {
      setLoadingHotspotDetails(false);
    }
  };

  // AI Hotspot Explanation Request ("Why is this area high risk?")
  const handleExplainHotspot = async () => {
    if (!selectedHotspot) return;

    setLoadingHotspotDetails(true);
    try {
      const satSegments = satelliteData?.result?.segmentation?.segments || {};
      const res = await api.explainHotspot({
        zone_id: selectedHotspot.props.zone_name || "Zone Hotspot",
        center: { lat: selectedHotspot.lat, lon: selectedHotspot.lon },
        temperature: selectedHotspot.props.temperature || 39.5,
        persistence_hours: selectedHotspot.props.persistence_hours || 4.5,
        vegetation_coverage_pct: satSegments.Tree || satSegments['Low Vegetation'] || 5.1,
        building_coverage_pct: satSegments.Building || 34.2,
        ground_coverage_pct: satSegments['Ground / Asphalt'] || 38.6,
        risk_score: 82.0
      });
      setAiExplanation(res);
    } catch (e) {
      console.error("Explain hotspot error:", e);
    } finally {
      setLoadingHotspotDetails(false);
    }
  };

  const toggleOverlay = (ovId) => {
    setActiveOverlays(prev =>
      prev.includes(ovId) ? prev.filter(i => i !== ovId) : [...prev, ovId]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Header with Product Title & Primary Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        analyticMode={analyticMode}
        setAnalyticMode={setAnalyticMode}
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onOpenReport={() => setIsReportOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 max-w-[1700px] mx-auto w-full flex flex-col gap-5">
        {/* Executive Top KPI Strip */}
        <KpiCards
          summaryStats={summaryStats}
          totalAreaSqMi={polygonAreaSqMi}
          zoneCount={tilesGeoJSON?.length || (polygonAreaSqMi > 0 ? 1 : 0)}
        />

        {/* Tab 1: OVERVIEW & COMMAND CENTER LAYOUT */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* 3-Column GIS Command Center Layout: Sidebar | Map | Inspector */}
            <div className="flex flex-col lg:flex-row gap-5 items-start">
              {/* Left Control Sidebar (260px) */}
              <LeftSidebar
                analyticMode={analyticMode}
                setAnalyticMode={setAnalyticMode}
                selectedCity={selectedCity?.name}
                onSelectCity={(city) => setSelectedCity(city)}
                startDate={startDate}
                setStartDate={setStartDate}
                startTime={startTime}
                setStartTime={setStartTime}
                onStartAnalysis={handleStartAnalysis}
                isAnalyzing={isAnalyzing}
                selectedPolygonFeature={selectedPolygonFeature}
                polygonAreaSqMi={polygonAreaSqMi}
                activeBaseLayer={activeBaseLayer}
                setActiveBaseLayer={setActiveBaseLayer}
                activeOverlays={activeOverlays}
                toggleOverlay={toggleOverlay}
              />

              {/* Central Map Hero Area */}
              <div className="flex-1 w-full h-[580px]">
                <MapContainer
                  onPolygonCreated={handlePolygonCreated}
                  onPolygonCleared={handlePolygonCleared}
                  heatmapGeoJSON={heatmapGeoJSON}
                  tilesGeoJSON={tilesGeoJSON}
                  onFeatureSelect={handleFeatureSelect}
                  highlightedZoneIds={highlightedZoneIds}
                />
              </div>

              {/* Right Inspector Panel (340px) */}
              <div className="w-full lg:w-[340px] flex-shrink-0 space-y-4">
                {selectedHotspot ? (
                  <div className="space-y-3">
                    <div className="relative">
                      <button
                        onClick={() => setSelectedHotspot(null)}
                        className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 p-1 z-10"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <VulnerabilityScoreCard
                        zoneTitle={selectedHotspot.props.zone_name || 'Hotspot Zone'}
                        rank="Rank #2 of 4 zones"
                        riskInfo={{
                          vulnerability_score: 82.0,
                          risk_level: "EXTREME",
                          sub_scores: {
                            heat_exposure: { score: 88.0 },
                            population_sensitivity: { score: 70.0 },
                            urban_environment: { score: 81.0 },
                            adaptive_capacity: { score: 67.0 }
                          },
                          top_drivers: [
                            { driver: "High Heat Exposure", detail: `${selectedHotspot.props.temperature || 39.5}°C surface heat` },
                            { driver: "Built Hardscape Density", detail: "34.2% building + 38.6% asphalt" }
                          ]
                        }}
                      />
                    </div>

                    {/* AI Reasoning Trigger */}
                    <button
                      onClick={handleExplainHotspot}
                      className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold py-2 rounded-xl flex items-center justify-center gap-2 transition-all text-xs"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      Why is this area high risk?
                    </button>

                    {/* AI Explanation Result */}
                    {aiExplanation && (
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-card space-y-2 text-xs text-slate-700">
                        <div className="font-bold text-slate-900 flex items-center justify-between border-b border-slate-100 pb-1.5 font-heading">
                          <span>AI Hotspot Reasoning</span>
                          <span className="bg-rose-50 text-rose-700 px-2 py-0.5 rounded text-[10px] border border-rose-200">
                            {aiExplanation.risk_level} Risk
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-slate-600">{aiExplanation.summary}</p>
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mt-2">
                          Primary Contributing Drivers:
                        </div>
                        <ul className="space-y-1">
                          {aiExplanation.primary_factors.map((f, i) => (
                            <li key={i} className="flex items-start gap-1 text-[11px] text-slate-800">
                              <ChevronRight className="w-3 h-3 text-emerald-600 flex-shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-card text-center text-slate-500 text-xs">
                    <Layers className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                    <p className="font-bold text-slate-800 font-heading">No Zone Selected</p>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      Select a hotspot or sub-zone on the map to inspect heat vulnerability, environmental indicators, and AI insights.
                    </p>
                  </div>
                )}

                {/* Environmental Parameters */}
                <EnvironmentalPanel envData={envData} />
              </div>
            </div>

            {/* Satellite & Street View Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SatellitePanel satelliteData={satelliteData} />
              <StreetViewPanel streetViewData={streetViewData} />
            </div>

            {/* Bottom Analytics Strip */}
            <BottomAnalytics
              summaryStats={summaryStats}
              onSelectZone={(zoneId) => setHighlightedZoneIds([zoneId])}
              onOpenCopilot={() => setIsCopilotOpen(true)}
            />
          </div>
        )}

        {/* Tab 2: PRIORITY ZONES */}
        {activeTab === 'rankings' && (
          <ZoneRankings
            jobId={currentJob?.job_id}
            summaryStats={summaryStats}
            onSelectZone={(zoneId) => {
              setHighlightedZoneIds([zoneId]);
              setActiveTab('overview');
            }}
          />
        )}

        {/* Tab 3: ACTION PLANNER */}
        {activeTab === 'planner' && (
          <ResiliencePlanner jobId={currentJob?.job_id} summaryStats={summaryStats} />
        )}

        {/* Tab 4: SCENARIO SIMULATOR */}
        {activeTab === 'simulator' && (
          <ScenarioSimulator
            zoneName={selectedHotspot?.props?.zone_name || "Zone 2"}
          />
        )}
      </main>

      {/* AI Copilot Light Drawer */}
      <ClimateCopilot
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        jobId={currentJob?.job_id}
        zonesContext={summaryStats?.zone_summaries}
        selectedZoneId={selectedHotspot?.props?.zone_name}
        onHighlightZones={(zoneIds) => setHighlightedZoneIds(zoneIds)}
      />

      {/* Executive Report Modal */}
      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        zoneName={selectedHotspot?.props?.zone_name || "Zone 2"}
        summaryStats={summaryStats}
        selectedHotspot={selectedHotspot}
        satelliteData={satelliteData}
        envData={envData}
        aiExplanation={aiExplanation}
      />
    </div>
  );
}
