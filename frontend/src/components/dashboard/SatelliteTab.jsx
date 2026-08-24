import React, { useState } from 'react';
import { Layers, Image as ImageIcon, ChevronDown, ChevronUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

export default function SatelliteTab({ satelliteData }) {
  const [showMetadata, setShowMetadata] = useState(false);
  const [hoveredClass, setHoveredClass] = useState(null);

  if (!satelliteData) {
    return (
      <div className="text-center py-6 text-slate-400 text-xs">
        <ImageIcon className="w-6 h-6 mx-auto mb-2 opacity-50" />
        <p>Processing satellite imagery or no data available for this zone.</p>
      </div>
    );
  }

  const result = satelliteData?.result || {};
  const segmentation = result?.segmentation || {};
  const segments = segmentation?.segments || {};
  const legend = segmentation?.image_legend || {};
  
  const originalImageBase64 = result?.orignal_image?.[0] || '';
  const segmentedImageBase64 = segmentation?.image_content || '';

  // Transform data for charts
  const rgbToHex = (arr) => {
    if (!arr || arr.length < 3) return '#cbd5e1';
    return '#' + arr.map(x => {
      const hex = parseInt(x).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  };

  const chartData = Object.entries(segments).map(([name, pct]) => {
    const val = typeof pct === 'number' ? Math.round(pct * 100) / 100 : parseFloat(pct) || 0;
    const color = legend[name] ? rgbToHex(legend[name]) : '#94a3b8';
    const rgbStr = legend[name] ? legend[name].join(', ') : 'N/A';
    return { name, value: val, color, rgb: rgbStr };
  }).sort((a, b) => b.value - a.value);

  const getImageSrc = (b64) => {
    if (!b64) return null;
    if (b64.startsWith('data:image')) return b64;
    return `data:image/png;base64,${b64}`;
  };

  return (
    <div className="space-y-6">
      
      {/* 1. SATELLITE IMAGES */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-slate-50 p-2 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 text-center">Original Satellite</div>
          <div className="aspect-square bg-slate-200 rounded-lg overflow-hidden border border-slate-300 relative group cursor-pointer">
            {getImageSrc(originalImageBase64) ? (
              <img src={getImageSrc(originalImageBase64)} alt="Original Satellite" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[10px] text-slate-400">
                <ImageIcon className="w-4 h-4 mb-1 opacity-50" />
                No Image
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-50 p-2 rounded-xl border border-slate-200">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 text-center">Segmented Image</div>
          <div className="aspect-square bg-slate-200 rounded-lg overflow-hidden border border-slate-300 relative group cursor-pointer">
            {getImageSrc(segmentedImageBase64) ? (
              <img src={getImageSrc(segmentedImageBase64)} alt="Segmentation Mask" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[10px] text-slate-400">
                <Layers className="w-4 h-4 mb-1 opacity-50" />
                No Mask
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. LAND COVER BREAKDOWN (Horizontal Bars) */}
      <div>
        <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider mb-3 border-b border-slate-100 pb-1">
          Land Cover Breakdown
        </h4>
        <div className="space-y-3">
          {chartData.map((item) => (
            <div 
              key={item.name} 
              className={`transition-opacity ${hoveredClass && hoveredClass !== item.name ? 'opacity-40' : 'opacity-100'}`}
              onMouseEnter={() => setHoveredClass(item.name)}
              onMouseLeave={() => setHoveredClass(null)}
            >
              <div className="flex justify-between items-end mb-1">
                <div className="text-[11px] font-semibold text-slate-700 capitalize">
                  {item.name} <span className="text-[9px] text-slate-400 ml-1 font-mono font-normal">RGB {item.rgb}</span>
                </div>
                <div className="text-xs font-bold text-slate-900 font-mono">{item.value}%</div>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/50">
                <div 
                  className="h-full rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${item.value}%`, backgroundColor: item.color }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. LAND COVER COMPOSITION (Donut Chart) */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col items-center">
        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 w-full text-center">
          Composition Chart
        </h4>
        <div className="h-40 w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={45}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                onMouseEnter={(_, index) => setHoveredClass(chartData[index].name)}
                onMouseLeave={() => setHoveredClass(null)}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    opacity={hoveredClass && hoveredClass !== entry.name ? 0.3 : 1}
                  />
                ))}
              </Pie>
              <RechartsTooltip 
                formatter={(value) => [`${value}%`]}
                contentStyle={{ borderRadius: '8px', fontSize: '11px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ fontWeight: 'bold' }}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Inner circle text */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-slate-400 font-bold text-xs"><Layers className="w-4 h-4" /></span>
          </div>
        </div>
      </div>

      {/* 4. METADATA SECTION (Collapsible) */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
        <button 
          onClick={() => setShowMetadata(!showMetadata)}
          className="w-full flex items-center justify-between p-3 text-[11px] font-bold text-slate-700 uppercase tracking-wider hover:bg-slate-100 transition-colors"
        >
          <span>Satellite Metadata</span>
          {showMetadata ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        
        {showMetadata && (
          <div className="p-3 border-t border-slate-200 space-y-2 text-[10px]">
            <div className="flex justify-between items-center py-0.5">
              <span className="text-slate-500 font-medium">Image Year</span>
              <span className="font-mono font-medium text-slate-800">{result?.image_year || 'N/A'}</span>
            </div>
            {result?.orignal_image_shape && (
              <div className="flex justify-between items-center py-0.5">
                <span className="text-slate-500 font-medium">Image Dimensions</span>
                <span className="font-mono font-medium text-slate-800">
                  {result.orignal_image_shape[1]} × {result.orignal_image_shape[0]} px
                </span>
              </div>
            )}
            <div className="flex justify-between items-center py-0.5">
              <span className="text-slate-500 font-medium">Processing Time</span>
              <span className="font-mono font-medium text-slate-800">{result?.processing_time?.toFixed(3) || 'N/A'} sec</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
