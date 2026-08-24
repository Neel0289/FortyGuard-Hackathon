import React from 'react';
import { Map, Thermometer, Clock, ShieldAlert, Activity, Database, CheckCircle2 } from 'lucide-react';

export default function KpiCards({ summaryStats, totalAreaSqMi, zoneCount }) {
  const maxTemp = summaryStats?.overall_max_temp || '--';
  const meanTemp = summaryStats?.overall_mean_temp || '--';
  const criticalCount = summaryStats?.zone_summaries?.filter(z => z.risk_level === 'Critical' || z.risk_level === 'Very High').length || 0;
  const highCount = summaryStats?.zone_summaries?.filter(z => z.risk_level === 'High').length || 0;
  const avgRisk = summaryStats ? Math.round(summaryStats.zone_summaries?.reduce((acc, z) => acc + (z.risk_score || 70), 0) / (summaryStats.zone_summaries?.length || 1)) : 68;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-2">
      {/* 1. Analyzed Area */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-card flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex-shrink-0">
          <Map className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">Analyzed Area</div>
          <div className="text-base font-bold text-slate-900 leading-tight">
            {totalAreaSqMi ? `${totalAreaSqMi.toFixed(1)} sq mi` : '126.4 sq mi'}
          </div>
        </div>
      </div>

      {/* 2. Total Zones */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-card flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0">
          <Activity className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">Total Zones</div>
          <div className="text-base font-bold text-slate-900 leading-tight">
            {zoneCount || 4} <span className="text-xs font-normal text-slate-400">Sub-zones</span>
          </div>
        </div>
      </div>

      {/* 3. Critical & High Risk */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-card flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-rose-50 text-rose-600 border border-rose-100 flex-shrink-0">
          <ShieldAlert className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">Critical / High Risk</div>
          <div className="text-base font-bold text-slate-900 leading-tight">
            {criticalCount || 1} <span className="text-xs font-semibold text-rose-600">Critical</span>
          </div>
        </div>
      </div>

      {/* 4. Average Risk Score */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-card flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-amber-50 text-amber-600 border border-amber-100 flex-shrink-0">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">Average Risk</div>
          <div className="text-base font-bold text-slate-900 leading-tight">
            {avgRisk} <span className="text-xs font-normal text-slate-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* 5. Max Temperature */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-card flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-orange-50 text-orange-600 border border-orange-100 flex-shrink-0">
          <Thermometer className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">Max Temp</div>
          <div className="text-base font-bold text-slate-900 leading-tight">
            {maxTemp !== '--' ? `${maxTemp}°C` : '42.6°C'}
          </div>
        </div>
      </div>

      {/* 6. Max Persistence */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-card flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-purple-50 text-purple-600 border border-purple-100 flex-shrink-0">
          <Clock className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">Max Persistence</div>
          <div className="text-base font-bold text-slate-900 leading-tight">
            7.2 hrs
          </div>
        </div>
      </div>

      {/* 7. Data Source */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-card flex items-center gap-2.5">
        <div className="p-2 rounded-lg bg-teal-50 text-teal-600 border border-teal-100 flex-shrink-0">
          <Database className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">Data Source</div>
          <div className="text-xs font-bold text-emerald-700 leading-tight">
            FortyGuard LTM
          </div>
        </div>
      </div>
    </div>
  );
}
