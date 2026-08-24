import * as turf from '@turf/turf';

export const SQ_METERS_PER_SQ_MILE = 2589988.110336;

export function calculateAreaSqMi(geojsonGeometry) {
  if (!geojsonGeometry) return 0;
  try {
    const areaSqM = turf.area(geojsonGeometry);
    return areaSqM / SQ_METERS_PER_SQ_MILE;
  } catch (e) {
    console.error("Turf area calculation error:", e);
    return 0;
  }
}

export function formatArea(sqMi) {
  if (sqMi < 0.01) return "< 0.01 sq mi";
  return `${sqMi.toFixed(2)} sq mi`;
}

export function calculatePolygonCenter(feature) {
  try {
    const center = turf.centerOfMass(feature);
    const [lon, lat] = center.geometry.coordinates;
    return { lat, lon };
  } catch (e) {
    return { lat: 36.1699, lon: -115.1398 }; // Default Las Vegas, Nevada
  }
}
