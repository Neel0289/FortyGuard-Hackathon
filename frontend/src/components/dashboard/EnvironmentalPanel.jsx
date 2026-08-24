import React from 'react';
import { Sun, Wind, Droplets, CloudRain, Activity, Info } from 'lucide-react';

export default function EnvironmentalPanel({ envData }) {
  if (!envData) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 text-center text-slate-500 text-xs shadow-card">
        <Info className="w-6 h-6 mx-auto mb-2 text-slate-400" />
        Select any hotspot or zone on the map to inspect real-time FortyGuard Environmental Parameters.
      </div>
    );
  }

  const location = envData?.result?.locations?.[0] || {};
  const params = location?.parameters || {};
  const solar = location?.solar_irradiance || {};

  const temp = location?.temperature || '--';
  const heatIndex = params?.heat_index_celsius?.[0] ?? '--';
  const apparentTemp = params?.apparent_temperature_celsius?.[0] ?? '--';
  const humidity = params?.relative_humidity_percent?.[0] ?? '--';
  const wetBulb = params?.wet_bulb_temperature_celsius?.[0] ?? '--';
  const aqi = params?.['air_quality:idx']?.[0] ?? '--';
  const pm25 = params?.['air_quality_pm2p5:idx']?.[0] ?? '--';
  const co2 = params?.co2_ppm?.[0] ?? '--';
  const ghi = solar?.clear_sky?.ghi ?? '--';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-xs text-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-heading">
          <Sun className="w-4 h-4 text-amber-500" />
          FortyGuard Environmental Intelligence
        </h3>
        <span className="text-[10px] text-slate-500 font-mono">
          Lat: {location?.lat?.toFixed(3)}, Lon: {location?.lon?.toFixed(3)}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Heat Index */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">Heat Index</div>
          <div className="text-sm font-bold text-amber-700 mt-0.5">{heatIndex}°C</div>
          <div className="text-[9px] text-slate-400">Thermal Comfort</div>
        </div>

        {/* Apparent Temp */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">Apparent Temp</div>
          <div className="text-sm font-bold text-rose-700 mt-0.5">{apparentTemp}°C</div>
          <div className="text-[9px] text-slate-400">Perceived Thermal</div>
        </div>

        {/* Relative Humidity */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">Humidity</div>
          <div className="text-sm font-bold text-blue-700 mt-0.5">{humidity}%</div>
          <div className="text-[9px] text-slate-400">Atmospheric Moisture</div>
        </div>

        {/* Wet Bulb */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">Wet Bulb Temp</div>
          <div className="text-sm font-bold text-teal-700 mt-0.5">{wetBulb}°C</div>
          <div className="text-[9px] text-slate-400">Heat Stress Threshold</div>
        </div>

        {/* AQI */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">AQI Index</div>
          <div className="text-sm font-bold text-purple-700 mt-0.5">{aqi}</div>
          <div className="text-[9px] text-slate-400">PM2.5: {pm25}</div>
        </div>

        {/* CO2 */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">CO₂ Level</div>
          <div className="text-sm font-bold text-slate-800 mt-0.5">{co2} ppm</div>
          <div className="text-[9px] text-slate-400">Urban Baseline</div>
        </div>

        {/* Solar GHI */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">Solar Irradiance</div>
          <div className="text-sm font-bold text-emerald-700 mt-0.5">{ghi} W/m²</div>
          <div className="text-[9px] text-slate-400">Clear Sky GHI</div>
        </div>

        {/* Elevation */}
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
          <div className="text-[10px] text-slate-500 font-semibold uppercase">Elevation</div>
          <div className="text-sm font-bold text-slate-700 mt-0.5">{location?.elevation || 15} m</div>
          <div className="text-[9px] text-slate-400">Topographic Level</div>
        </div>
      </div>
    </div>
  );
}
