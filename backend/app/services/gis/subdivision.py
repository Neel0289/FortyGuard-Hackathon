import math
from typing import List, Dict, Any, Tuple
from shapely.geometry import shape, mapping, Polygon, MultiPolygon, box
import pyproj
from functools import partial
from shapely.ops import transform

SQ_METERS_PER_SQ_MILE = 2_589_988.110336

def calculate_polygon_area_sq_mi(geojson_geometry: Dict[str, Any]) -> float:
    """
    Calculate the exact geodesic area of a GeoJSON polygon in square miles.
    """
    try:
        geom = shape(geojson_geometry)
        if geom.is_empty:
            return 0.0
        
        # Project to Equal Area projection (Mollweide or Equal Area Cylindrical / WGS84 Geodetic)
        # Using pyproj geodesic area calculation
        geod = pyproj.Geod(ellps="WGS84")
        area_sq_m = abs(geod.geometry_area_perimeter(geom)[0])
        return area_sq_m / SQ_METERS_PER_SQ_MILE
    except Exception as e:
        print(f"Error calculating polygon area: {e}")
        # Fallback approximation
        bounds = geom.bounds
        dx = (bounds[2] - bounds[0]) * 69.0  # Approx miles per deg lat
        dy = (bounds[3] - bounds[1]) * 53.0  # Approx miles per deg lon
        return abs(dx * dy * 0.7)

def subdivide_polygon(
    geojson_feature: Dict[str, Any],
    max_area_sq_mi: float = 10.0,
    target_tile_sq_mi: float = 8.5
) -> List[Dict[str, Any]]:
    """
    Subdivides a large GeoJSON polygon into smaller sub-polygons under max_area_sq_mi.
    Target tile size defaults to ~8.5 sq mi for safety.
    Returns a list of GeoJSON Polygon features.
    """
    # Normalize input feature/geometry
    if geojson_feature.get("type") == "FeatureCollection":
        features = geojson_feature.get("features", [])
        if not features:
            return []
        geom_dict = features[0].get("geometry")
    elif geojson_feature.get("type") == "Feature":
        geom_dict = geojson_feature.get("geometry")
    else:
        geom_dict = geojson_feature

    original_geom = shape(geom_dict)
    total_area_sq_mi = calculate_polygon_area_sq_mi(geom_dict)

    if total_area_sq_mi <= max_area_sq_mi:
        # Fits within limit
        return [{
            "type": "Feature",
            "properties": {
                "tile_index": 0,
                "area_sq_mi": round(total_area_sq_mi, 2),
                "is_subdivided": False
            },
            "geometry": mapping(original_geom)
        }]

    # Compute grid layout
    minx, miny, maxx, maxy = original_geom.bounds
    lat_mid = (miny + maxy) / 2.0
    
    # Calculate degree step size corresponding to target tile dimension
    # 1 deg lat ~ 69 miles
    # 1 deg lon ~ 69 * cos(lat) miles
    side_len_mi = math.sqrt(target_tile_sq_mi)
    deg_lat_step = side_len_mi / 69.0
    deg_lon_step = side_len_mi / (69.0 * math.cos(math.radians(lat_mid)))

    num_cols = max(1, math.ceil((maxx - minx) / deg_lon_step))
    num_rows = max(1, math.ceil((maxy - miny) / deg_lat_step))

    step_lon = (maxx - minx) / num_cols
    step_lat = (maxy - miny) / num_rows

    tiles = []
    tile_idx = 0

    for r in range(num_rows):
        for c in range(num_cols):
            cell_minx = minx + c * step_lon
            cell_maxx = minx + (c + 1) * step_lon
            cell_miny = miny + r * step_lat
            cell_maxy = miny + (r + 1) * step_lat

            grid_cell = box(cell_minx, cell_miny, cell_maxx, cell_maxy)
            intersection = original_geom.intersection(grid_cell)

            if not intersection.is_empty:
                if isinstance(intersection, Polygon):
                    intersected_geoms = [intersection]
                elif isinstance(intersection, MultiPolygon):
                    intersected_geoms = list(intersection.geoms)
                else:
                    intersected_geoms = []

                for poly in intersected_geoms:
                    if poly.area > 0:
                        poly_dict = mapping(poly)
                        area_mi = calculate_polygon_area_sq_mi(poly_dict)
                        if area_mi > 0.01:  # Filter out tiny slivers
                            tiles.append({
                                "type": "Feature",
                                "properties": {
                                    "tile_index": tile_idx,
                                    "zone_name": f"Zone {tile_idx + 1}",
                                    "area_sq_mi": round(area_mi, 2),
                                    "is_subdivided": True,
                                    "row": r,
                                    "col": c
                                },
                                "geometry": poly_dict
                            })
                            tile_idx += 1

    return tiles
