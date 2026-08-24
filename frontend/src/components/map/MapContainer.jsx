import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import { calculateAreaSqMi, formatArea } from '../../utils/turfUtils';
import { MapPin, Trash2, Compass, Hexagon as PolygonIcon, Layers } from 'lucide-react';

// CARTO Positron Light Basemap Style
const CARTO_LIGHT_MAP_STYLE = {
  version: 8,
  sources: {
    'carto-light-tiles': {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
        'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
        'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png'
      ],
      tileSize: 256,
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }
  },
  layers: [
    {
      id: 'carto-light-layer',
      type: 'raster',
      source: 'carto-light-tiles',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

// MapLibre v4 compatible MapboxDraw theme styles for Light Theme
const LIGHT_DRAW_STYLES = [
  {
    'id': 'gl-draw-polygon-fill-inactive',
    'type': 'fill',
    'filter': ['all', ['==', 'active', 'false'], ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
    'paint': {
      'fill-color': '#10b981',
      'fill-outline-color': '#059669',
      'fill-opacity': 0.12
    }
  },
  {
    'id': 'gl-draw-polygon-fill-active',
    'type': 'fill',
    'filter': ['all', ['==', 'active', 'true'], ['==', '$type', 'Polygon']],
    'paint': {
      'fill-color': '#10b981',
      'fill-outline-color': '#059669',
      'fill-opacity': 0.22
    }
  },
  {
    'id': 'gl-draw-polygon-stroke-inactive',
    'type': 'line',
    'filter': ['all', ['==', 'active', 'false'], ['==', '$type', 'Polygon'], ['!=', 'mode', 'static']],
    'layout': {
      'line-cap': 'round',
      'line-join': 'round'
    },
    'paint': {
      'line-color': '#059669',
      'line-width': 2
    }
  },
  {
    'id': 'gl-draw-polygon-stroke-active',
    'type': 'line',
    'filter': ['all', ['==', 'active', 'true'], ['==', '$type', 'Polygon']],
    'layout': {
      'line-cap': 'round',
      'line-join': 'round'
    },
    'paint': {
      'line-color': '#047857',
      'line-width': 2.5
    }
  },
  {
    'id': 'gl-draw-point-inactive',
    'type': 'circle',
    'filter': ['all', ['==', 'active', 'false'], ['==', '$type', 'Point'], ['==', 'meta', 'feature'], ['!=', 'mode', 'static']],
    'paint': {
      'circle-radius': 5,
      'circle-color': '#059669'
    }
  },
  {
    'id': 'gl-draw-point-active',
    'type': 'circle',
    'filter': ['all', ['==', 'active', 'true'], ['==', '$type', 'Point'], ['!=', 'meta', 'midpoint']],
    'paint': {
      'circle-radius': 7,
      'circle-color': '#047857'
    }
  }
];

// Nevada, USA State Bounding Box (Strict Boundary Lock)
const NEVADA_MAX_BOUNDS = [
  [-120.5, 34.5], // Southwest coordinates (Nevada border margin)
  [-113.5, 42.5]  // Northeast coordinates (Nevada border margin)
];

export default function MapContainer({
  onPolygonCreated,
  onPolygonCleared,
  heatmapGeoJSON,
  tilesGeoJSON,
  onFeatureSelect,
  highlightedZoneIds = []
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const drawRef = useRef(null);
  
  const [selectedAreaSqMi, setSelectedAreaSqMi] = useState(0);
  const [drawMode, setDrawMode] = useState(null);

  useEffect(() => {
    if (mapRef.current) return;
    if (!mapContainerRef.current) return;

    // Initialize MapLibre centered on Las Vegas, Nevada with strict Nevada State maxBounds
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: CARTO_LIGHT_MAP_STYLE,
      center: [-115.1398, 36.1699], // Las Vegas, Nevada
      zoom: 11.5,
      maxBounds: NEVADA_MAX_BOUNDS
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: {},
      styles: LIGHT_DRAW_STYLES,
      defaultMode: 'simple_select'
    });
    map.addControl(draw, 'top-left');
    drawRef.current = draw;
    mapRef.current = map;

    const handleDrawUpdate = () => {
      const data = draw.getAll();
      if (data.features.length > 0) {
        const lastFeature = data.features[data.features.length - 1];
        const sqMi = calculateAreaSqMi(lastFeature.geometry);
        setSelectedAreaSqMi(sqMi);
        if (onPolygonCreated) {
          onPolygonCreated(lastFeature, sqMi);
        }
      } else {
        setSelectedAreaSqMi(0);
        if (onPolygonCleared) onPolygonCleared();
      }
    };

    map.on('draw.create', handleDrawUpdate);
    map.on('draw.update', handleDrawUpdate);
    map.on('draw.delete', () => {
      setSelectedAreaSqMi(0);
      if (onPolygonCleared) onPolygonCleared();
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync heatmap & tile grid layers when data updates
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (map.isStyleLoaded()) {
      updateMapLayers();
    } else {
      map.on('load', updateMapLayers);
    }

    function updateMapLayers() {
      // 1. Heatmap fill layer
      if (heatmapGeoJSON && heatmapGeoJSON.features && heatmapGeoJSON.features.length > 0) {
        if (map.getSource('heatmap-source')) {
          map.getSource('heatmap-source').setData(heatmapGeoJSON);
        } else {
          map.addSource('heatmap-source', {
            type: 'geojson',
            data: heatmapGeoJSON
          });

          map.addLayer({
            id: 'heatmap-fill',
            type: 'fill',
            source: 'heatmap-source',
            paint: {
              'fill-color': [
                'interpolate',
                ['linear'],
                ['get', 'temperature'],
                28, '#10b981', // Low - Green
                33, '#84cc16',
                36, '#eab308', // Moderate - Yellow
                39, '#f97316', // High - Orange
                42, '#ef4444'  // Extreme - Red
              ],
              'fill-opacity': 0.70
            }
          });

          map.addLayer({
            id: 'heatmap-outline',
            type: 'line',
            source: 'heatmap-source',
            paint: {
              'line-color': '#ffffff',
              'line-width': 0.6,
              'line-opacity': 0.8
            }
          });

          map.on('click', 'heatmap-fill', (e) => {
            if (e.features.length > 0) {
              const feat = e.features[0];
              const props = feat.properties;
              const coords = e.lngLat;
              if (onFeatureSelect) {
                onFeatureSelect({ props, lat: coords.lat, lon: coords.lng });
              }
            }
          });

          map.on('mouseenter', 'heatmap-fill', () => {
            map.getCanvas().style.cursor = 'pointer';
          });
          map.on('mouseleave', 'heatmap-fill', () => {
            map.getCanvas().style.cursor = '';
          });
        }
      }

      // 2. Subdivided Tile Grid Layer
      if (tilesGeoJSON && tilesGeoJSON.length > 0) {
        const gridCollection = {
          type: 'FeatureCollection',
          features: tilesGeoJSON
        };

        if (map.getSource('tiles-source')) {
          map.getSource('tiles-source').setData(gridCollection);
        } else {
          map.addSource('tiles-source', {
            type: 'geojson',
            data: gridCollection
          });

          map.addLayer({
            id: 'tiles-outline',
            type: 'line',
            source: 'tiles-source',
            paint: {
              'line-color': '#059669',
              'line-width': 2
            }
          });

          map.addLayer({
            id: 'tiles-fill',
            type: 'fill',
            source: 'tiles-source',
            paint: {
              'fill-color': '#10b981',
              'fill-opacity': 0.05
            }
          });
        }

        // Fit map bounds to tiles
        const bounds = new maplibregl.LngLatBounds();
        tilesGeoJSON.forEach(t => {
          const coords = t.geometry.coordinates[0];
          coords.forEach(c => bounds.extend(c));
        });
        map.fitBounds(bounds, { padding: 40 });
      }
    }
  }, [heatmapGeoJSON, tilesGeoJSON]);

  const handleStartDrawPolygon = () => {
    if (drawRef.current) {
      drawRef.current.deleteAll();
      drawRef.current.changeMode('draw_polygon');
      setDrawMode('draw_polygon');
    }
  };

  const handleClearDrawings = () => {
    if (drawRef.current) {
      drawRef.current.deleteAll();
      setSelectedAreaSqMi(0);
      setDrawMode(null);
      if (onPolygonCleared) onPolygonCleared();
    }
  };

  return (
    <div className="relative w-full h-full min-h-[560px] rounded-xl overflow-hidden border border-slate-200 shadow-card bg-slate-100">
      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Nevada Scope Badge (Top Right Center) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-white/95 backdrop-blur px-3 py-1 rounded-full text-[11px] font-bold text-slate-800 shadow-sm border border-slate-200 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
        <span>Nevada, USA Coverage Area</span>
      </div>

      {/* Floating Minimal Drawing Controls (Top-Left) */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <button
          onClick={handleStartDrawPolygon}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm border transition-all ${
            drawMode === 'draw_polygon'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <PolygonIcon className="w-4 h-4 text-emerald-600" />
          <span>Draw Polygon</span>
        </button>

        {selectedAreaSqMi > 0 && (
          <button
            onClick={handleClearDrawings}
            className="bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Floating Selected Area Status Badge (Top-Right) */}
      {selectedAreaSqMi > 0 && (
        <div className="absolute top-4 right-14 z-10 bg-white/95 backdrop-blur px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800 shadow-sm border border-slate-200 border-l-4 border-l-emerald-600">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Selected Area</div>
          <div className="text-sm font-bold text-emerald-700">
            {formatArea(selectedAreaSqMi)}
          </div>
          {selectedAreaSqMi > 10.0 && (
            <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
              Subdividing into safety sub-zones
            </div>
          )}
        </div>
      )}

      {/* Floating Heat Risk Legend (Bottom-Left) */}
      <div className="absolute bottom-6 left-4 z-10 bg-white/95 backdrop-blur p-3 rounded-xl text-xs shadow-card border border-slate-200 max-w-xs">
        <div className="flex items-center justify-between text-slate-700 font-bold mb-1.5 text-[11px] uppercase tracking-wider">
          <span>Heat Vulnerability Index</span>
          <Compass className="w-3.5 h-3.5 text-emerald-600" />
        </div>
        <div className="h-2.5 w-full rounded heat-gradient-bar mb-1.5"></div>
        <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
          <span className="text-emerald-600">0 Low</span>
          <span className="text-amber-500">40 Mod</span>
          <span className="text-orange-500">70 High</span>
          <span className="text-rose-600">100 Extreme</span>
        </div>
      </div>
    </div>
  );
}
