import React from 'react';
import { Sun, Wind, Droplets, CloudRain, Thermometer, Cloud } from 'lucide-react';

// Reusable Metric Card
const MetricCard = ({ label, value, unit, icon: Icon, colorClass, status }) => (
  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex flex-col justify-between h-full">
    <div className="flex items-center justify-between mb-1.5">
      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{label}</div>
      {Icon && <Icon className={`w-3.5 h-3.5 ${colorClass}`} />}
    </div>
    <div className="flex items-baseline gap-1 mt-auto">
      <div className={`text-sm font-bold ${colorClass}`}>{value}</div>
      {unit && <div className="text-[10px] font-semibold text-slate-400">{unit}</div>}
    </div>
    {status && (
      <div className="text-[9px] font-bold mt-1 text-slate-500 border border-slate-200 bg-white px-1.5 py-0.5 rounded inline-block self-start">
        {status}
      </div>
    )}
  </div>
);

export default function EnvironmentalTab({ envData, summaryMode = false }) {
  if (!envData) {
    return (
      <div className="text-center py-6 text-slate-400 text-xs">
        <Sun className="w-6 h-6 mx-auto mb-2 opacity-50" />
        <p>No environmental data available for this location.</p>
      </div>
    );
  }

  const location = envData?.result?.locations?.[0] || {};
  const params = location?.parameters || {};
  const solar = location?.solar_irradiance || {};

  // Core Metrics
  const temp = location?.temperature ?? '--';
  const heatIndex = params?.heat_index_celsius?.[0] ?? '--';
  const apparentTemp = params?.apparent_temperature_celsius?.[0] ?? '--';
  const humidity = params?.relative_humidity_percent?.[0] ?? '--';
  const wetBulb = params?.wet_bulb_temperature_celsius?.[0] ?? '--';
  const precipitation = params?.precipitation_mm?.[0] ?? '0.0';
  const cloudCover = params?.cloud_cover_octas?.[0] ?? '--';

  // Air Quality
  const aqi = params?.['air_quality:idx']?.[0] ?? '--';
  const pm25 = params?.['air_quality_pm2p5:idx']?.[0] ?? '--';
  const pm10 = params?.['air_quality_pm10:idx']?.[0] ?? '--';
  const no2 = params?.['air_quality_no2:idx']?.[0] ?? '--';
  const o3 = params?.['air_quality_o3:idx']?.[0] ?? '--';
  const so2 = params?.['air_quality_so2:idx']?.[0] ?? '--';
  const co = params?.['air_quality_co:idx']?.[0] ?? '--';

  // Solar
  const ghi = solar?.clear_sky?.ghi ?? '--';
  const dni = solar?.clear_sky?.dni ?? '--';
  const dhi = solar?.clear_sky?.dhi ?? '--';

  const getAqiStatus = (val) => {
    if (val === '--') return null;
    if (val <= 50) return 'Good';
    if (val <= 100) return 'Moderate';
    if (val <= 150) return 'Unhealthy (Sensitive)';
    return 'Unhealthy';
  };

  return (
    <div className="space-y-5">
      
      {/* 1. ENVIRONMENTAL CONDITIONS */}
      <div>
        <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-2 border-b border-slate-100 pb-1">
          Environmental Conditions
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <MetricCard label="Temperature" value={temp} unit="°C" icon={Thermometer} colorClass="text-amber-600" />
          <MetricCard label="Heat Index" value={heatIndex} unit="°C" icon={Sun} colorClass="text-orange-600" />
          <MetricCard label="Apparent Temp." value={apparentTemp} unit="°C" icon={Thermometer} colorClass="text-rose-600" />
          <MetricCard label="Humidity" value={humidity} unit="%" icon={Droplets} colorClass="text-blue-600" />
          
          {!summaryMode && (
            <>
              <MetricCard label="Wet Bulb" value={wetBulb} unit="°C" icon={Thermometer} colorClass="text-teal-600" />
              <MetricCard label="Precipitation" value={precipitation} unit="mm" icon={CloudRain} colorClass="text-slate-600" />
              <MetricCard label="Cloud Cover" value={cloudCover} unit="octas" icon={Cloud} colorClass="text-slate-500" />
              <MetricCard label="Wind Speed" value={params?.wind_speed_ms?.[0] ?? '--'} unit="m/s" icon={Wind} colorClass="text-slate-600" />
            </>
          )}
        </div>
      </div>

      {/* Extended Information only if not in summary mode */}
      {!summaryMode && (
        <>
          {/* 2. AIR QUALITY */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-2 border-b border-slate-100 pb-1">
              Air Quality
            </h4>
            
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-slate-700">Overall AQ Index</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-purple-700 font-mono">{aqi}</span>
                  {getAqiStatus(aqi) && (
                    <span className="bg-purple-100 text-purple-800 border border-purple-200 text-[10px] px-1.5 py-0.5 rounded font-bold">
                      {getAqiStatus(aqi)}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="space-y-1">
                {[
                  { label: 'PM2.5 Index', val: pm25 },
                  { label: 'PM10 Index', val: pm10 },
                  { label: 'NO₂ Index', val: no2 },
                  { label: 'O₃ Index', val: o3 },
                  { label: 'SO₂ Index', val: so2 },
                  { label: 'CO AQI', val: co },
                ].map((aq, idx) => (
                  <div key={idx} className="flex justify-between items-center text-[11px] py-1 border-t border-slate-100/50">
                    <span className="text-slate-500 font-medium">{aq.label}</span>
                    <span className="text-slate-800 font-bold font-mono">{aq.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. SOLAR IRRADIANCE */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-2 border-b border-slate-100 pb-1">
              Solar Irradiance
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] font-bold text-slate-500">GHI</div>
                <div className="text-xs font-bold text-amber-600 mt-0.5 font-mono">{ghi}</div>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] font-bold text-slate-500">DNI</div>
                <div className="text-xs font-bold text-amber-600 mt-0.5 font-mono">{dni}</div>
              </div>
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
                <div className="text-[10px] font-bold text-slate-500">DHI</div>
                <div className="text-xs font-bold text-amber-600 mt-0.5 font-mono">{dhi}</div>
              </div>
            </div>
            <div className="text-[9px] text-slate-400 mt-1.5 text-center px-2">
              GHI: Global Horizontal, DNI: Direct Normal, DHI: Diffuse Horizontal
            </div>
          </div>
        </>
      )}
    </div>
  );
}
