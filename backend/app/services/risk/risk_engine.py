from typing import Dict, Any, List

def calculate_heat_risk_score(
    temperature: float,
    persistence_hours: float = 0.0,
    heat_index: float = 0.0,
    apparent_temp: float = 0.0,
    vegetation_coverage_pct: float = 10.0,
    building_coverage_pct: float = 30.0,
    ground_coverage_pct: float = 30.0,
    air_quality_idx: float = 50.0
) -> Dict[str, Any]:
    """
    Computes a transparent 0-100 Heat Risk Score with factor breakdown.
    Weights:
    - Thermal Stress (Temperature & Heat Index): 35%
    - Heat Exposure (Persistence): 25%
    - Built Environment (High building/asphalt, low vegetation): 25%
    - Environmental Vulnerability (AQI & Humidity): 15%
    """
    # 1. Thermal Stress (0-100)
    # Baseline 25°C = 0, 45°C = 100
    temp_score = min(100.0, max(0.0, (temperature - 25.0) * 5.0))
    effective_hi = max(heat_index, apparent_temp, temperature)
    hi_score = min(100.0, max(0.0, (effective_hi - 25.0) * 5.0))
    thermal_stress = (temp_score * 0.6) + (hi_score * 0.4)

    # 2. Heat Exposure Persistence (0-100)
    # 0 hours = 0, 10+ hours = 100
    exposure_persistence = min(100.0, max(0.0, persistence_hours * 10.0))

    # 3. Built Environment Vulnerability (0-100)
    # High built (buildings + ground) and low vegetation increases risk
    built_pct = building_coverage_pct + ground_coverage_pct
    built_score = min(100.0, built_pct)
    veg_defense = min(100.0, vegetation_coverage_pct * 3.0)  # 33% veg gives 100% defense
    built_vulnerability = max(0.0, built_score - veg_defense)

    # 4. Air Quality Burden (0-100)
    # AQI 0-50 = 0, 200 = 100
    aqi_burden = min(100.0, max(0.0, (air_quality_idx - 50.0) * 0.67))

    # Total Score
    total_score = round(
        (thermal_stress * 0.35) +
        (exposure_persistence * 0.25) +
        (built_vulnerability * 0.25) +
        (aqi_burden * 0.15),
        1
    )

    # Risk level classification
    if total_score >= 85.0:
        risk_level = "Critical"
    elif total_score >= 70.0:
        risk_level = "Very High"
    elif total_score >= 50.0:
        risk_level = "High"
    elif total_score >= 30.0:
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    # Identify primary contributing factors backed by empirical data
    contributing_factors = []
    if temperature >= 35.0:
        contributing_factors.append(f"Elevated ambient temperature ({temperature}°C)")
    if effective_hi >= 38.0:
        contributing_factors.append(f"High thermal apparent heat index ({effective_hi}°C)")
    if persistence_hours >= 3.0:
        contributing_factors.append(f"Prolonged heat persistence ({persistence_hours} hours continuous)")
    if vegetation_coverage_pct < 10.0:
        contributing_factors.append(f"Deficient urban tree canopy / vegetation ({vegetation_coverage_pct}%)")
    if building_coverage_pct + ground_coverage_pct > 60.0:
        contributing_factors.append(f"High built-environment hardscape ratio ({round(building_coverage_pct + ground_coverage_pct, 1)}%)")
    if air_quality_idx > 100:
        contributing_factors.append(f"Elevated air quality stress index (AQI {air_quality_idx})")

    if not contributing_factors:
        contributing_factors.append("Nominal environmental conditions within baseline threshold")

    return {
        "score": total_score,
        "risk_level": risk_level,
        "sub_scores": {
            "thermal_stress": round(thermal_stress, 1),
            "exposure_persistence": round(exposure_persistence, 1),
            "built_vulnerability": round(built_vulnerability, 1),
            "air_quality_burden": round(aqi_burden, 1)
        },
        "contributing_factors": contributing_factors
    }
