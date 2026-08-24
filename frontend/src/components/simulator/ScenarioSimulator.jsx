import React, { useState, useEffect } from 'react';
import { Sliders, Trees, HeartPulse, Droplets, Bell, ArrowDownRight, CheckCircle, Info, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

export default function ScenarioSimulator({ currentIndicators, zoneName = "Zone 2" }) {
  const [treePct, setTreePct] = useState(10);
  const [coolingCenters, setCoolingCenters] = useState(2);
  const [waterStations, setWaterStations] = useState(5);
  const [heatAlerts, setHeatAlerts] = useState(true);

  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const defaultIndicators = currentIndicators || {
    temperature: 39.5,
    persistence_hours: 4.5,
    heat_index: 44.2,
    population_density_sq_mi: 9200,
    tree_coverage_pct: 5.1,
    building_coverage_pct: 34.2,
    ground_coverage_pct: 38.6,
    cooling_center_dist_km: 3.5,
    air_quality_idx: 118
  };

  useEffect(() => {
    handleRunSimulation();
  }, [treePct, coolingCenters, waterStations, heatAlerts]);

  const handleRunSimulation = async () => {
    setLoading(true);
    try {
      const res = await api.runScenario({
        indicators: defaultIndicators,
        tree_increase_pct: parseFloat(treePct),
        cooling_centers_added: parseInt(coolingCenters),
        water_stations_added: parseInt(waterStations),
        heat_alerts_enabled: heatAlerts
      });
      setSimResult(res);
    } catch (e) {
      console.error("Simulation error:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card text-xs text-slate-800 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 font-heading">
            <Sliders className="w-5 h-5 text-emerald-600" />
            Climate Intervention Scenario Simulator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Model hypothetical municipal cooling interventions for <strong>{zoneName}</strong> and estimate vulnerability score reductions.
          </p>
        </div>

        <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 text-[10px] font-bold">
          Planning Scenario Mode
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sliders Control Column (6 Cols) */}
        <div className="lg:col-span-6 space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Intervention Parameters</div>

          {/* 1. Tree Canopy Slider */}
          <div>
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Trees className="w-4 h-4 text-emerald-600" /> Tree Canopy Increase:
              </span>
              <span className="font-bold text-emerald-700 font-mono">+{treePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="1"
              value={treePct}
              onChange={(e) => setTreePct(e.target.value)}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
              <span>+0%</span>
              <span>+15%</span>
              <span>+30%</span>
            </div>
          </div>

          {/* 2. Cooling Centers Addition Slider */}
          <div>
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-blue-600" /> Additional Cooling Shelters:
              </span>
              <span className="font-bold text-blue-700 font-mono">+{coolingCenters} Facilities</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={coolingCenters}
              onChange={(e) => setCoolingCenters(e.target.value)}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
              <span>+0</span>
              <span>+5</span>
              <span>+10</span>
            </div>
          </div>

          {/* 3. Water Hydration Stations */}
          <div>
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-teal-600" /> Emergency Water Stations:
              </span>
              <span className="font-bold text-teal-700 font-mono">+{waterStations} Stations</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={waterStations}
              onChange={(e) => setWaterStations(e.target.value)}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
              <span>+0</span>
              <span>+10</span>
              <span>+20</span>
            </div>
          </div>

          {/* 4. Heat Emergency Alerts Toggle */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-amber-500" /> Target SMS Emergency Heat Alerts:
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={heatAlerts}
                onChange={(e) => setHeatAlerts(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
        </div>

        {/* Results Comparison Column (6 Cols) */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-3">
          {simResult ? (
            <div className="space-y-3">
              {/* Score Comparison Display */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                  <div className="text-[10px] text-slate-500 uppercase font-semibold">Current Risk Score</div>
                  <div className="text-3xl font-extrabold text-slate-900 font-heading mt-0.5">
                    {simResult.current_score || 87}
                  </div>
                  <div className="text-[10px] text-rose-600 font-bold mt-1 uppercase">
                    {simResult.current_risk_level || 'Extreme'}
                  </div>
                </div>

                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 text-center">
                  <div className="text-[10px] text-emerald-800 uppercase font-semibold">Simulated Risk Score</div>
                  <div className="text-3xl font-extrabold text-emerald-700 font-heading mt-0.5">
                    {simResult.scenario_score || 74}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-bold mt-1 uppercase">
                    {simResult.scenario_risk_level || 'High'}
                  </div>
                </div>
              </div>

              {/* Delta Banner */}
              <div className="bg-emerald-500/10 border border-emerald-300 p-3.5 rounded-xl flex items-center justify-between text-emerald-900">
                <div className="flex items-center gap-2 font-bold text-xs">
                  <ArrowDownRight className="w-5 h-5 text-emerald-600" />
                  Estimated Vulnerability Change:
                </div>
                <div className="text-base font-extrabold font-mono text-emerald-700">
                  {simResult.score_delta || -13} pts ({simResult.percent_reduction || 15}% reduction)
                </div>
              </div>

              {/* Affected Residents */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex justify-between items-center text-xs">
                <span className="text-slate-600">Target Protected Population:</span>
                <span className="font-bold text-slate-900 font-mono">{simResult.affected_population?.toLocaleString() || '45,200'} Residents</span>
              </div>

              {/* Disclaimer */}
              <div className="flex items-start gap-1.5 text-[10px] text-slate-500 bg-slate-100 p-2.5 rounded-lg border border-slate-200">
                <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                <span>{simResult.disclaimer || 'Planning Scenario — Estimates microclimate thermal risk score reduction based on FortyGuard empirical parameter sensitivities. Does not represent scientifically guaranteed weather forecasting.'}</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <RefreshCw className="w-6 h-6 mx-auto mb-2 text-slate-400 animate-spin" />
              Calculating scenario simulation...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
