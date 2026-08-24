import React from 'react';
import { PieChart, Trophy, Activity, Sparkles, ChevronRight, CheckCircle, Clock } from 'lucide-react';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function BottomAnalytics({ summaryStats, onSelectZone, onOpenCopilot }) {
  const zones = summaryStats?.zone_summaries || [
    { zone_name: 'Zone 2', risk_score: 82, risk_level: 'Extreme' },
    { zone_name: 'Zone 3', risk_score: 72, risk_level: 'High' },
    { zone_name: 'Zone 4', risk_score: 61, risk_level: 'Moderate' },
    { zone_name: 'Zone 1', risk_score: 58, risk_level: 'Moderate' }
  ];

  // Risk Distribution Data
  const riskCounts = { Extreme: 0, High: 0, Moderate: 0, Low: 0 };
  zones.forEach(z => {
    const lvl = z.risk_level || 'Moderate';
    if (riskCounts[lvl] !== undefined) riskCounts[lvl]++;
    else riskCounts['High']++;
  });

  const donutData = [
    { name: 'Extreme', value: riskCounts.Extreme || 1, color: '#ef4444' },
    { name: 'High', value: riskCounts.High || 2, color: '#f97316' },
    { name: 'Moderate', value: riskCounts.Moderate || 1, color: '#eab308' },
    { name: 'Low', value: riskCounts.Low || 0, color: '#10b981' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Risk Distribution */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-xs text-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 font-heading text-xs">
            <PieChart className="w-4 h-4 text-emerald-600" />
            Risk Distribution
          </h3>
          <span className="text-[10px] font-semibold text-slate-500">{zones.length} Total Zones</span>
        </div>

        <div className="flex items-center justify-between gap-2 my-1">
          <div className="w-24 h-24 flex-shrink-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={24}
                  outerRadius={40}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </RePieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-base font-bold text-slate-900 font-heading">{zones.length}</span>
            </div>
          </div>

          <div className="space-y-1 text-[11px] flex-1">
            {donutData.map(d => (
              <div key={d.name} className="flex items-center justify-between font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-slate-700">{d.name}</span>
                </span>
                <span className="font-bold text-slate-900">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Card 2: Top Priority Zones */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-xs text-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 font-heading text-xs">
            <Trophy className="w-4 h-4 text-amber-500" />
            Top Priority Zones
          </h3>
          <span className="text-[10px] text-slate-400">Ranked</span>
        </div>

        <div className="space-y-1.5 my-1">
          {zones.slice(0, 4).map((z, idx) => {
            const isExtreme = z.risk_score >= 80 || z.risk_level === 'Extreme';
            const isHigh = z.risk_score >= 60 || z.risk_level === 'High';
            return (
              <div
                key={z.zone_name || idx}
                onClick={() => onSelectZone && onSelectZone(z.zone_name)}
                className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-emerald-300 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="w-4 text-center font-bold text-slate-400 text-[10px]">{idx + 1}</span>
                  <span className="font-bold text-slate-900">{z.zone_name || `Zone ${idx+1}`}</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    isExtreme ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                    isHigh ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                    'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {z.risk_level || 'High'}
                  </span>
                </div>
                <span className="font-bold text-slate-900 font-mono text-[11px]">
                  {z.risk_score || 75}/100
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Card 3: Recent Analysis Activity */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-xs text-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 font-heading text-xs">
            <Activity className="w-4 h-4 text-blue-600" />
            Recent Analysis Workflow
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">Live Sync</span>
        </div>

        <div className="space-y-1.5 my-1 text-[11px]">
          {[
            { label: 'Complete Area Analysis', status: 'Completed', time: 'Just now' },
            { label: 'Environmental Parameters', status: 'Completed', time: '1m ago' },
            { label: 'Satellite Segmentation', status: 'Completed', time: '2m ago' },
            { label: 'Heat Intelligence Models', status: 'Completed', time: '2m ago' }
          ].map((act, i) => (
            <div key={i} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="font-medium text-slate-700">{act.label}</span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                <CheckCircle className="w-2.5 h-2.5" />
                {act.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Card 4: AI Copilot Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-xs text-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 font-heading text-xs">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            AI Decision Support Summary
          </h3>
        </div>

        <p className="text-[11px] text-slate-600 leading-relaxed my-1">
          Zone 2 exhibits severe thermal exposure combined with minimal urban canopy. Immediate shade infrastructure and cool pavement interventions recommended.
        </p>

        <button
          onClick={onOpenCopilot}
          className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors mt-2 text-[11px]"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Ask AI Climate Copilot</span>
        </button>
      </div>
    </div>
  );
}
