from app.services.gis.subdivision import subdivide_polygon, calculate_polygon_area_sq_mi
from app.services.risk.risk_engine import calculate_heat_risk_score
from app.services.fortyguard.mock_data import generate_mock_heatmap_result

poly = {
    'type': 'Polygon',
    'coordinates': [[
        [-87.75, 41.80],
        [-87.60, 41.80],
        [-87.60, 41.95],
        [-87.75, 41.95],
        [-87.75, 41.80]
    ]]
}

area = calculate_polygon_area_sq_mi(poly)
print(f"Calculated Large Polygon Area: {area:.2f} sq mi")
tiles = subdivide_polygon(poly, max_area_sq_mi=10.0, target_tile_sq_mi=8.5)
print(f"Subdivided into {len(tiles)} tiles!")
for t in tiles:
    print(f"  - {t['properties']['zone_name']}: {t['properties']['area_sq_mi']} sq mi")

risk = calculate_heat_risk_score(temperature=39.5, persistence_hours=4.5, vegetation_coverage_pct=4.2)
print(f"Risk Score: {risk['score']}/100 ({risk['risk_level']})")
print("Factors:", risk['contributing_factors'])
