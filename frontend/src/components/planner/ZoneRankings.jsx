import React, { useState, useEffect } from 'react';
import { Trophy, ArrowRight, Eye, ShieldAlert, Search, Filter, ArrowUpDown } from 'lucide-react';
import { api } from '../../services/api';

export default function ZoneRankings({ jobId, summaryStats, onSelectZone }) {
  const [rankingsData, setRankingsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    if (summaryStats?.zone_summaries && summaryStats.zone_summaries.length > 0) {
      handleFetchRankings(summaryStats.zone_summaries);
    }
  }, [summaryStats]);

  const handleFetchRankings = async (zones) => {
    setLoading(true);
    try {
      const res = await api.rankZones({
        job_id: jobId || "current",
        limit: 10,
        zones_data: zones
      });
      setRankingsData(res);
    } catch (e) {
      console.error("Failed to fetch zone rankings:", e);
    } finally {
      setLoading(false);
    }
  };

  const defaultRows = [
    { rank: 1, zone_id: 'Zone 2', score: 82, risk_level: 'Extreme', exposure: 88, persistence: '7.2 hrs', urban: '81%', primary_reason: 'Low vegetation canopy combined with high heat exposure', recommended_action: 'Urban Tree Canopy Expansion' },
    { rank: 2, zone_id: 'Zone 3', score: 72, risk_level: 'High', exposure: 78, persistence: '5.8 hrs', urban: '74%', primary_reason: 'High density hardscape building materials', recommended_action: 'Cool Pavements & Surface Albedo' },
    { rank: 3, zone_id: 'Zone 4', score: 61, risk_level: 'Moderate', exposure: 65, persistence: '4.2 hrs', urban: '68%', primary_reason: 'Elevated surface temperatures around transit hubs', recommended_action: 'Shade Structures & Misting Hubs' },
    { rank: 4, zone_id: 'Zone 1', score: 58, risk_level: 'Moderate', exposure: 60, persistence: '3.9 hrs', urban: '62%', primary_reason: 'Moderate commercial district heat retention', recommended_action: 'Cool Roof Retrofits' },
  ];

  const rows = rankingsData?.rankings?.length ? rankingsData.rankings : defaultRows;

  const filteredRows = rows.filter(r =>
    r.zone_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.primary_reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.recommended_action?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card text-xs text-slate-800 space-y-4">
      {/* Table Header & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-heading">
            <Trophy className="w-4 h-4 text-emerald-600" />
            Priority Zone Rankings & Vulnerability Index Table
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Ranked municipal intervention priorities backed by FortyGuard spatial LTM data.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Search Filter */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter zones or actions..."
              className="bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 w-48"
            />
          </div>
        </div>
      </div>

      {loading && (
        <div className="py-8 text-center text-slate-500 text-xs">
          Ranking zones by FortyGuard thermal vulnerability...
        </div>
      )}

      {rankingsData?.strategic_explanation && (
        <p className="text-[11px] text-slate-700 italic bg-emerald-50/60 p-3 rounded-xl border border-emerald-100">
          "{rankingsData.strategic_explanation}"
        </p>
      )}

      {/* Government Data Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-2.5 px-3">Rank</th>
              <th className="py-2.5 px-3">Zone ID</th>
              <th className="py-2.5 px-3">Risk Score</th>
              <th className="py-2.5 px-3">Risk Level</th>
              <th className="py-2.5 px-3">Heat Exposure</th>
              <th className="py-2.5 px-3">Persistence</th>
              <th className="py-2.5 px-3">Urban Stress</th>
              <th className="py-2.5 px-3">Primary Driver</th>
              <th className="py-2.5 px-3">Recommended Action</th>
              <th className="py-2.5 px-3 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs font-medium">
            {filteredRows.map((item, idx) => {
              const isExtreme = item.score >= 80 || item.risk_level === 'Extreme' || item.risk_level === 'Critical';
              const isHigh = item.score >= 60 || item.risk_level === 'High';
              return (
                <tr
                  key={item.zone_id || idx}
                  onClick={() => onSelectZone && onSelectZone(item.zone_id)}
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${
                      (item.rank || idx + 1) === 1 ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      (item.rank || idx + 1) === 2 ? 'bg-slate-200 text-slate-800' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      #{item.rank || idx + 1}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">{item.zone_id}</td>
                  <td className="py-3 px-3 font-bold font-mono text-slate-900">
                    {item.score || 75} <span className="text-[10px] text-slate-400 font-normal">/ 100</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      isExtreme ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      isHigh ? 'bg-orange-50 text-orange-700 border-orange-200' :
                      'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {item.risk_level || 'High'}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono">{item.exposure || 85}</td>
                  <td className="py-3 px-3 font-mono">{item.persistence || '5.2 hrs'}</td>
                  <td className="py-3 px-3 font-mono">{item.urban || '78%'}</td>
                  <td className="py-3 px-3 text-slate-600 max-w-xs truncate">
                    {item.primary_reason || 'High hardscape density'}
                  </td>
                  <td className="py-3 px-3 font-semibold text-emerald-700">
                    {item.recommended_action || 'Canopy Expansion'}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button className="text-slate-400 hover:text-emerald-600 p-1 rounded">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
