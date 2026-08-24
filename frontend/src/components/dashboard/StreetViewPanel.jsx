import React from 'react';
import { Camera } from 'lucide-react';

export default function StreetViewPanel({ streetViewData }) {
  if (!streetViewData) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 text-center text-slate-500 text-xs shadow-card">
        <Camera className="w-6 h-6 mx-auto mb-2 text-slate-400" />
        Select a coordinate on the map to inspect FortyGuard Street View Segmentation.
      </div>
    );
  }

  const result = streetViewData?.result || {};
  const front = result?.front || {};
  const segments = front?.segments || {};
  const legend = front?.image_legend || {};
  const dateStr = front?.image_date || '2024-07-15';
  const originalB64 = front?.original_image || '';
  const segmentedB64 = front?.segmented_image || '';

  const getImageSrc = (b64) => {
    if (!b64) return null;
    if (b64.startsWith('data:image')) return b64;
    return `data:image/png;base64,${b64}`;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card text-xs text-slate-800 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-heading">
          <Camera className="w-4 h-4 text-emerald-600" />
          FortyGuard Ground-Level Street View Segmentation
        </h3>
        <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-mono border border-slate-200">
          Date: {dateStr}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Images */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
            <div className="text-[10px] text-slate-500 font-semibold mb-1 uppercase">Ground View</div>
            <div className="aspect-video bg-slate-100 rounded overflow-hidden flex items-center justify-center border border-slate-200">
              {getImageSrc(originalB64) ? (
                <img src={getImageSrc(originalB64)} alt="Street View" className="w-full h-full object-cover" />
              ) : (
                <div className="text-[10px] text-slate-400">Street Image Rendered</div>
              )}
            </div>
          </div>

          <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-center">
            <div className="text-[10px] text-slate-500 font-semibold mb-1 uppercase">Facade Mask</div>
            <div className="aspect-video bg-slate-100 rounded overflow-hidden flex items-center justify-center border border-slate-200">
              {getImageSrc(segmentedB64) ? (
                <img src={getImageSrc(segmentedB64)} alt="Facade Segmentation" className="w-full h-full object-cover" />
              ) : (
                <div className="text-[10px] text-slate-400">Facade Mask Rendered</div>
              )}
            </div>
          </div>
        </div>

        {/* Structural Breakdown */}
        <div>
          <div className="text-[11px] font-bold text-slate-900 mb-2">Facade & Canopy Metrics (%)</div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {Object.entries(segments).map(([name, pct]) => (
              <div key={name} className="flex items-center justify-between bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: legend[name] || '#10b981' }} />
                  <span className="text-slate-800 font-medium">{name}</span>
                </div>
                <span className="font-bold text-slate-900 font-mono">{pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
