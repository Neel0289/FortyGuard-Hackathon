import React from 'react';
import { Sparkles, ChevronRight, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AIInsightsTab({ aiExplanation, onExplainHotspot, loading, riskLevel }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-10 space-y-3">
        <div className="relative flex h-10 w-10">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-10 w-10 bg-emerald-500 items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
        </div>
        <p className="text-xs text-slate-500 font-semibold animate-pulse">Generating AI intelligence...</p>
      </div>
    );
  }

  if (!aiExplanation) {
    return (
      <div className="text-center py-6 text-slate-400 text-xs">
        <Sparkles className="w-6 h-6 mx-auto mb-2 opacity-50" />
        <p className="mb-4 text-[11px] leading-relaxed">
          AI Insights are not yet generated for this zone. 
          Generate a detailed breakdown of heat vulnerability drivers and recommended actions.
        </p>
        <button
          onClick={onExplainHotspot}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-2 mx-auto transition-all shadow-sm"
        >
          Generate Insights
        </button>
      </div>
    );
  }

  const getRiskColor = (level) => {
    switch(level?.toUpperCase()) {
      case 'EXTREME': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'HIGH': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'MODERATE': return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. EXECUTIVE SUMMARY */}
      <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <ShieldAlert className={`w-4 h-4 ${riskLevel === 'EXTREME' ? 'text-rose-600' : 'text-amber-600'}`} />
          <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">AI Executive Summary</h4>
          <span className={`ml-auto text-[9px] px-1.5 py-0.5 rounded font-bold border ${getRiskColor(aiExplanation.risk_level)}`}>
            {aiExplanation.risk_level} RISK
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-700">
          {aiExplanation.summary}
        </p>
      </div>

      {/* 2. PRIMARY DRIVERS */}
      <div>
        <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-2 border-b border-slate-100 pb-1">
          Primary Contributing Drivers
        </h4>
        <div className="space-y-2">
          {aiExplanation.primary_factors.map((f, i) => (
            <div key={i} className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
              <ChevronRight className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span className="text-[11px] text-slate-700 font-medium leading-relaxed">{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. RECOMMENDED ACTIONS */}
      <div>
        <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-2 border-b border-slate-100 pb-1">
          Recommended Interventions
        </h4>
        <div className="space-y-2">
          {aiExplanation.recommended_actions.map((act, i) => (
            <div key={i} className="flex items-start gap-2 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span className="text-[11px] text-slate-800 font-medium leading-relaxed">{act}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Re-generate button */}
      <div className="pt-2">
        <button
          onClick={onExplainHotspot}
          disabled={loading}
          className="w-full bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-semibold py-2 rounded-xl flex items-center justify-center gap-2 transition-all text-xs"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Refresh AI Insights
        </button>
      </div>
      
    </div>
  );
}
