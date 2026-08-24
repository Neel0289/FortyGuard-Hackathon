import React from 'react';
import { Play, MapPin, Calendar, Clock, Layers, Flame, Eye, Search } from 'lucide-react';

const NEVADA_CITIES = [
  { name: 'Las Vegas, NV', lat: 36.1699, lon: -115.1398 },
  { name: 'Reno, NV', lat: 39.5296, lon: -119.8138 },
  { name: 'Henderson, NV', lat: 36.0395, lon: -114.9817 },
  { name: 'Carson City, NV', lat: 39.1638, lon: -119.7674 },
  { name: 'North Las Vegas, NV', lat: 36.1988, lon: -115.1175 },
];

export default function LeftSidebar({
  analyticMode,
  setAnalyticMode,
  selectedCity,
  onSelectCity,
  startDate,
  setStartDate,
  startTime,
  setStartTime,
  onStartAnalysis,
  isAnalyzing,
  selectedPolygonFeature,
  polygonAreaSqMi,
  activeBaseLayer,
  setActiveBaseLayer,
  activeOverlays,
  toggleOverlay
}) {
  return (
    <aside className="w-full lg:w-[260px] flex-shrink-0 space-y-4">
      {/* Analysis Controls Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-slate-800 space-y-3.5">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
          <Flame className="w-4 h-4 text-emerald-600" />
          <span>Analysis Controls</span>
        </div>

        {/* Nevada City Quick-Select */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Select Nevada City / Region
          </label>
          <div className="relative">
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <select
              value={selectedCity || ''}
              onChange={(e) => {
                const found = NEVADA_CITIES.find(c => c.name === e.target.value);
                if (found && onSelectCity) onSelectCity(found);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
            >
              <option value="">Select Nevada Region...</option>
              {NEVADA_CITIES.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-semibold text-slate-500 mb-1">Date</label>
            <div className="relative">
              <Calendar className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input
                type="date"
                value={startDate || '2024-07-15'}
                onChange={(e) => setStartDate && setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md pl-6 pr-1 py-1 text-[11px] text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-slate-500 mb-1">Time</label>
            <div className="relative">
              <Clock className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input
                type="time"
                value={startTime || '14:00'}
                onChange={(e) => setStartTime && setStartTime(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md pl-6 pr-1 py-1 text-[11px] text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Analysis Type */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
            Analysis Metric
          </label>
          <div className="space-y-1 text-xs font-medium">
            {[
              { id: 'temperature', label: 'Thermal Temperature (°C)' },
              { id: 'persistence', label: 'Heat Persistence (hrs)' },
              { id: 'exceedance', label: 'Exceedance Index' },
              { id: 'vulnerability', label: '4-Factor Vulnerability' }
            ].map((type) => (
              <label
                key={type.id}
                className={`flex items-center gap-2 p-1.5 rounded-lg cursor-pointer transition-colors ${
                  analyticMode === type.id
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="analyticType"
                  value={type.id}
                  checked={analyticMode === type.id}
                  onChange={() => setAnalyticMode(type.id)}
                  className="w-3.5 h-3.5 text-emerald-600"
                />
                <span>{type.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={onStartAnalysis}
          disabled={!selectedPolygonFeature || isAnalyzing}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs py-2.5 rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all mt-2 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          {isAnalyzing ? 'Analyzing Region...' : 'Analyze Nevada Region'}
        </button>

        {polygonAreaSqMi > 0 && (
          <div className="text-[10px] text-slate-500 text-center bg-slate-50 p-1.5 rounded border border-slate-200">
            Selected Area: <strong className="text-emerald-700">{polygonAreaSqMi.toFixed(2)} sq mi</strong>
          </div>
        )}
      </div>

      {/* Layers & Overlays Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
          <Layers className="w-4 h-4 text-emerald-600" />
          <span>Nevada GIS Layers</span>
        </div>

        {/* Base Map Toggles */}
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Base Map
          </span>
          <div className="grid grid-cols-3 gap-1 text-[11px] font-medium">
            {['light', 'satellite', 'terrain'].map((base) => (
              <button
                key={base}
                onClick={() => setActiveBaseLayer && setActiveBaseLayer(base)}
                className={`py-1 rounded text-center capitalize transition-colors ${
                  (activeBaseLayer || 'light') === base
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {base}
              </button>
            ))}
          </div>
        </div>

        {/* Nevada GIS Overlays */}
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Nevada Overlays
          </span>
          <div className="space-y-1 text-xs">
            {[
              { id: 'boundaries', label: 'Nevada County Boundaries' },
              { id: 'healthcare', label: 'Nevada Medical Facilities' },
              { id: 'cooling_centers', label: 'Nevada Cooling Shelters' },
              { id: 'green_spaces', label: 'Parks & Green Spaces' },
              { id: 'schools', label: 'Nevada Schools' },
            ].map((ov) => {
              const isActive = activeOverlays?.includes(ov.id);
              return (
                <label
                  key={ov.id}
                  className="flex items-center justify-between p-1 rounded hover:bg-slate-50 cursor-pointer text-slate-700 text-[11px]"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!isActive}
                      onChange={() => toggleOverlay && toggleOverlay(ov.id)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    {ov.label}
                  </span>
                  <Eye className={`w-3 h-3 ${isActive ? 'text-emerald-600' : 'text-slate-300'}`} />
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
