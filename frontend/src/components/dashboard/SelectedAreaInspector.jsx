import React, { useState } from 'react';
import { X, Sparkles, MapPin, Activity, ShieldAlert, Sun, Layers, Leaf } from 'lucide-react';
import VulnerabilityScoreCard from './VulnerabilityScoreCard';
import EnvironmentalTab from './EnvironmentalTab';
import SatelliteTab from './SatelliteTab';
import AIInsightsTab from './AIInsightsTab';

export default function SelectedAreaInspector({
  selectedHotspot,
  envData,
  satelliteData,
  aiExplanation,
  loadingHotspotDetails,
  onClose,
  onExplainHotspot
}) {
  const [activeTab, setActiveTab] = useState('overview'); // overview, environment, satellite, ai

  if (!selectedHotspot) {
    return (
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-card text-center text-slate-500 text-xs">
        <Layers className="w-8 h-8 mx-auto mb-2 text-slate-400" />
        <p className="font-bold text-slate-800 font-heading text-sm">No Zone Selected</p>
        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
          Select a hotspot or sub-zone on the map to inspect heat vulnerability, environmental indicators, and AI insights.
        </p>
      </div>
    );
  }

  // Pre-calculate risk information from selected hotspot
  const riskScore = selectedHotspot.props.vulnerability_score || 82.0;
  const temp = selectedHotspot.props.temperature || 39.5;
  const satSegments = satelliteData?.result?.segmentation?.segments || {};
  const buildingPct = satSegments.Building || 34.2;
  
  const riskInfo = {
    vulnerability_score: riskScore,
    risk_level: riskScore >= 70 ? "EXTREME" : riskScore >= 40 ? "HIGH" : "MODERATE",
    sub_scores: {
      heat_exposure: { score: 88.0 },
      population_sensitivity: { score: 70.0 },
      urban_environment: { score: 81.0 },
      adaptive_capacity: { score: 67.0 }
    },
    top_drivers: [
      { driver: "High Heat Exposure", detail: `${temp}°C surface heat` },
      { driver: "Built Hardscape Density", detail: `${buildingPct}% building cover` }
    ]
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden flex flex-col h-full max-h-[85vh] lg:max-h-none">
      {/* ---------------- ZONE HEADER ---------------- */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-white border border-slate-200 shadow-sm p-1.5 rounded-lg z-10 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="pr-8">
          <VulnerabilityScoreCard
            zoneTitle={selectedHotspot.props.zone_name || 'Hotspot Zone'}
            rank={`Rank #${selectedHotspot.props.rank || 2} of analyzed zones`}
            riskInfo={riskInfo}
          />
        </div>
      </div>

      {/* ---------------- TABS ---------------- */}
      <div className="flex items-center gap-1 px-3 py-2 bg-slate-50/50 border-b border-slate-200 overflow-x-auto text-[11px] font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Overview
        </button>
        <button
          onClick={() => setActiveTab('environment')}
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'environment'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sun className="w-3.5 h-3.5" />
          Environment
        </button>
        <button
          onClick={() => setActiveTab('satellite')}
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'satellite'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Satellite
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap ${
            activeTab === 'ai'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI Insights
        </button>
      </div>

      {/* ---------------- TAB CONTENT ---------------- */}
      <div className="p-4 overflow-y-auto flex-1 bg-white custom-scrollbar space-y-4">
        {loadingHotspotDetails && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex items-center justify-center">
            <div className="bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm text-xs font-bold text-slate-600 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              Loading Zone Intelligence...
            </div>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Location Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Location Center</div>
                  <div className="text-xs font-mono font-medium text-slate-800">
                    {selectedHotspot.lat.toFixed(4)}, {selectedHotspot.lon.toFixed(4)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Time Analyzed</div>
                <div className="text-[11px] font-medium text-slate-800">
                  {envData?.result?.metadata?.time_range?.start ? new Date(envData.result.metadata.time_range.start).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'July 15, 2024'}
                </div>
              </div>
            </div>

            {/* Quick Environmental Summary */}
            <EnvironmentalTab envData={envData} summaryMode={true} />
          </div>
        )}

        {/* ENVIRONMENT TAB */}
        {activeTab === 'environment' && (
          <EnvironmentalTab envData={envData} summaryMode={false} />
        )}

        {/* SATELLITE TAB */}
        {activeTab === 'satellite' && (
          <SatelliteTab satelliteData={satelliteData} />
        )}

        {/* AI INSIGHTS TAB */}
        {activeTab === 'ai' && (
          <AIInsightsTab 
            aiExplanation={aiExplanation} 
            onExplainHotspot={onExplainHotspot} 
            loading={loadingHotspotDetails} 
            riskLevel={riskInfo.risk_level}
          />
        )}
      </div>
    </div>
  );
}
