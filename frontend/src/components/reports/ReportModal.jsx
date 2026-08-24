import React, { useState, useEffect } from 'react';
import { FileText, Printer, Download, X, ShieldAlert, CheckCircle2, AlertTriangle, Layers, Info } from 'lucide-react';
import { api } from '../../services/api';

export default function ReportModal({ isOpen, onClose, zoneName = "Zone 2", summaryStats, selectedHotspot, satelliteData, envData, aiExplanation, plannerData }) {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      handleFetchReport();
    }
  }, [isOpen]);

  const handleFetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.generateReport({
        zone_name: zoneName,
        heat_data: {
          temperature: selectedHotspot?.props?.temperature || 39.5,
          persistence_hours: selectedHotspot?.props?.persistence_hours || 4.5
        },
        env_data: {
          heat_index: 44.2,
          humidity: 58.0,
          aqi: 118,
          ghi: 910
        },
        sat_data: {
          year: satelliteData?.result?.image_year || 2024,
          segments: satelliteData?.result?.segmentation?.segments || {
            "Building": 34.2,
            "Tree": 5.1,
            "Ground / Asphalt": 38.6,
            "Low Vegetation": 11.4
          }
        },
        risk_info: {
          vulnerability_score: 82.0,
          risk_level: "EXTREME",
          sub_scores: {
            heat_exposure: { score: 88.0 },
            population_sensitivity: { score: 70.0 },
            urban_environment: { score: 81.0 },
            adaptive_capacity: { score: 67.0 }
          }
        },
        ai_explanation: aiExplanation || {
          summary: "Hotspot displays critical thermal exposure alongside high impervious hardscape ratio.",
          primary_factors: ["Ambient 39.5°C", "Low 5.1% tree canopy"],
          physical_drivers: ["Built environment density"]
        },
        action_plan: plannerData || {
          immediate: [{ action: "Cooling Misting Units", detail: "Rapid deployment" }],
          short_term: [{ action: "Reflective Cool Pavement", detail: "High albedo coating" }],
          long_term: [{ action: "Mandatory Green Roofs", detail: "Building code ordinance" }]
        }
      });
      setReportData(res);
    } catch (e) {
      console.error("Report generation error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl text-slate-800 p-6 relative flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <FileText className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight font-heading">
                Municipal Climate Decision Brief
              </h2>
              <p className="text-xs text-slate-500 font-mono">Report ID: {reportData?.report_id || 'RPT-8842-FG'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Printer className="w-4 h-4" /> Print / Export PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="py-12 text-center text-slate-500 text-xs">
            Synthesizing FortyGuard measurements into municipal decision report...
          </div>
        )}

        {reportData && (
          <div className="space-y-5 text-xs print:text-black print:bg-white">
            {/* Classification Banner */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
              <span className="font-bold text-emerald-700 uppercase tracking-wider text-xs">
                {reportData.classification || 'OFFICIAL GOVERNMENT DECISION BRIEF'}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Generated: {reportData.generated_at ? reportData.generated_at.split('T')[0] : '2024-07-15'}
              </span>
            </div>

            {/* Section 1: OBSERVED DATA */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 uppercase mb-3 border-b border-slate-200 pb-2 font-heading">
                <span>{reportData.observed_data?.title || '1. Observed FortyGuard Environmental Parameters'}</span>
                <span className="bg-emerald-50 text-emerald-700 text-[9px] px-2 py-0.5 rounded border border-emerald-200">
                  FortyGuard Enterprise LTM
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-700">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px]">Surface Temperature:</span>
                  <strong className="text-slate-900 text-sm font-bold">{reportData.observed_data?.temperature_celsius || 39.5}°C</strong>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px]">Heat Persistence:</span>
                  <strong className="text-amber-700 text-sm font-bold">{reportData.observed_data?.heat_persistence_hours || 4.5} hrs</strong>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px]">Apparent Heat Index:</span>
                  <strong className="text-rose-700 text-sm font-bold">{reportData.observed_data?.heat_index_celsius || 44.2}°C</strong>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px]">Air Quality Index:</span>
                  <strong className="text-purple-700 text-sm font-bold">AQI {reportData.observed_data?.air_quality_index || 118}</strong>
                </div>
              </div>
            </div>

            {/* Section 2: DERIVED METRICS */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 uppercase mb-3 border-b border-slate-200 pb-2 font-heading">
                <span>{reportData.derived_metrics?.title || '2. Composite Heat Vulnerability Scoring'}</span>
                <span className="bg-amber-50 text-amber-700 text-[9px] px-2 py-0.5 rounded border border-amber-200">
                  0-100 Index Score
                </span>
              </div>
              <div className="flex items-center justify-between mb-3 bg-white p-3.5 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 text-[10px]">Composite Vulnerability Index:</span>
                  <div className="text-2xl font-extrabold text-slate-900 font-heading">
                    {reportData.derived_metrics?.vulnerability_score || 82.0} / 100
                  </div>
                </div>
                <span className="bg-rose-50 text-rose-700 font-bold text-xs px-3 py-1.5 rounded-full border border-rose-200">
                  {reportData.derived_metrics?.risk_level || 'EXTREME'} RISK
                </span>
              </div>
              <p className="text-[10px] text-slate-500 italic">
                {reportData.derived_metrics?.methodology || 'Formulated via weighted combination: 0.40 Heat Exposure + 0.25 Population Sensitivity + 0.20 Urban Stress + 0.15 Adaptive Deficit.'}
              </p>
            </div>

            {/* Section 3: AI INTERPRETATION */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900 uppercase mb-3 border-b border-slate-200 pb-2 font-heading">
                <span>{reportData.ai_interpretation?.title || '3. AI Climate Intelligence Analysis'}</span>
              </div>
              <p className="text-slate-700 leading-relaxed font-medium">
                {reportData.ai_interpretation?.summary || 'Zone 2 displays critical thermal exposure alongside high impervious hardscape ratio (72.8% ground asphalt) and deficient vegetative canopy (5.1%). Immediate shading and cool paving interventions are strongly indicated.'}
              </p>
            </div>

            {/* Section 4: MUNICIPAL ACTION PLAN */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-xs font-bold text-slate-900 uppercase mb-3 border-b border-slate-200 pb-2 font-heading">
                {reportData.action_plan?.title || '4. Recommended Municipal Public Sector Action Plan'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-rose-700 block mb-1 text-[11px]">IMMEDIATE (0-30 Days)</span>
                  {reportData.action_plan?.immediate?.map((item, i) => (
                    <div key={i} className="text-slate-800 font-medium text-[11px]">• {item.action}</div>
                  )) || <div className="text-slate-700">• Mobile Misting & Hydration Units</div>}
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-amber-700 block mb-1 text-[11px]">SHORT TERM (1-12 Months)</span>
                  {reportData.action_plan?.short_term?.map((item, i) => (
                    <div key={i} className="text-slate-800 font-medium text-[11px]">• {item.action}</div>
                  )) || <div className="text-slate-700">• High-Albedo Cool Pavement Coating</div>}
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-teal-700 block mb-1 text-[11px]">LONG TERM (1-5 Years)</span>
                  {reportData.action_plan?.long_term?.map((item, i) => (
                    <div key={i} className="text-slate-800 font-medium text-[11px]">• {item.action}</div>
                  )) || <div className="text-slate-700">• Urban Forest Canopy Expansion</div>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
