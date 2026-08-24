import React from 'react';
import { Layers, Image as ImageIcon } from 'lucide-react';

export default function SatellitePanel({ satelliteData }) {
  if (!satelliteData) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 text-center text-slate-500 text-xs shadow-card">
        <ImageIcon className="w-6 h-6 mx-auto mb-2 text-slate-400" />
        Select a map hotspot coordinate to inspect FortyGuard Satellite View Segmentation.
      </div>
    );
  }

  const result = satelliteData?.result || {};
  const segmentation = result?.segmentation || {};
  const segments = segmentation?.segments || {};
  const legend = segmentation?.image_legend || {};
  const year = result?.image_year || 2024;
  const originalImageBase64 = result?.orignal_image?.[0] || '';
  const segmentedImageBase64 = segmentation?.image_content || '';

  const chartData = Object.entries(segments).map(([name, pct]) => ({
    name,
    value: typeof pct === 'number' ? Math.round(pct * 10) / 10 : parseFloat(pct) || 0,
    color: legend[name] || '#64748b'
  }));

  const getImageSrc = (b64) => {
    if (!b64) return null;
    if (b64.startsWith('data:image')) return b64;
    return `data:image/png;base64,${b64}`;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-xs text-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-heading">
          <Layers className="w-4 h-4 text-emerald-600" />
          FortyGuard Satellite View Segmentation
        </h3>
        <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-mono border border-slate-200">
          Imagery Year: {year}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Images Display */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
            <div className="text-[10px] text-slate-500 font-semibold mb-1 uppercase">Original Satellite</div>
            <div className="aspect-square bg-slate-100 rounded overflow-hidden flex items-center justify-center border border-slate-200">
              {getImageSrc(originalImageBase64) ? (
                <img src={getImageSrc(originalImageBase64)} alt="Original Satellite" className="w-full h-full object-cover" />
              ) : (
                <div className="text-[10px] text-slate-400">Source Image Rendered</div>
              )}
            </div>
          </div>

          <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
            <div className="text-[10px] text-slate-500 font-semibold mb-1 uppercase">Segmentation Mask</div>
            <div className="aspect-square bg-slate-100 rounded overflow-hidden flex items-center justify-center border border-slate-200">
              {getImageSrc(segmentedImageBase64) ? (
                <img src={getImageSrc(segmentedImageBase64)} alt="Segmentation Mask" className="w-full h-full object-cover" />
              ) : (
                <div className="text-[10px] text-slate-400">Segment Mask Rendered</div>
              )}
            </div>
          </div>
        </div>

        {/* Class Coverage Breakdown */}
        <div className="flex flex-col justify-between">
          <div className="text-[11px] font-bold text-slate-900 mb-2">Land Cover Classification (%)</div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {chartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-800 font-medium">{item.name}</span>
                </div>
                <span className="font-bold text-slate-900 font-mono">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
