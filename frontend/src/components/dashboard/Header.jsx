import React from 'react';
import { ShieldAlert, Thermometer, Flame, Activity, Sparkles, Map, Trophy, ShieldCheck, Sliders, FileText, User } from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  analyticMode,
  setAnalyticMode,
  onOpenCopilot,
  onOpenReport,
  isMockMode = true
}) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      {/* Top Header Row (64-72px) */}
      <div className="max-w-[1700px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Left Branding */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-sm text-white">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight font-heading">
                CivicHeat AI
              </h1>
              <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline-block border-l border-slate-200 pl-2">
                AI Heat Vulnerability & Action Map
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Powered by FortyGuard
              </span>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Nevada, USA Only
              </span>
              {isMockMode && (
                <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-medium px-2 py-0.5 rounded-full hidden md:inline-block">
                  Simulation
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Analytics Mode Pills */}
          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center gap-1 text-xs">
            <button
              onClick={() => setAnalyticMode('temperature')}
              className={`px-3 py-1 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                analyticMode === 'temperature'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Thermometer className="w-3.5 h-3.5 text-emerald-600" />
              Temperature
            </button>
            <button
              onClick={() => setAnalyticMode('persistence')}
              className={`px-3 py-1 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                analyticMode === 'persistence'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              Persistence
            </button>
            <button
              onClick={() => setAnalyticMode('exceedance')}
              className={`px-3 py-1 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                analyticMode === 'exceedance'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-rose-500" />
              Exceedance
            </button>
          </div>

          {/* Zone Reports Button */}
          <button
            onClick={onOpenReport}
            className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-1.5 rounded-lg border border-slate-200 shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span>Reports</span>
          </button>

          {/* AI Copilot Button */}
          <button
            onClick={onOpenCopilot}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-emerald-100" />
            <span>AI Copilot</span>
          </button>

          {/* Profile Control */}
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 ml-1">
            <User className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Primary Navigation Row */}
      <div className="bg-slate-50/80 border-t border-slate-200">
        <div className="max-w-[1700px] mx-auto px-6 flex items-center gap-6 text-xs font-medium h-10 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Map },
            { id: 'rankings', label: 'Priority Zones', icon: Trophy },
            { id: 'planner', label: 'Action Planner', icon: ShieldCheck },
            { id: 'simulator', label: 'Scenario Simulator', icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`h-full flex items-center gap-2 border-b-2 transition-all font-semibold ${
                  isActive
                    ? 'border-emerald-600 text-emerald-700 font-bold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
