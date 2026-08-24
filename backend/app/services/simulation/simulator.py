from typing import Dict, Any
from app.services.risk.vulnerability_engine import calculate_heat_vulnerability_score

def simulate_intervention_scenario(
    current_indicators: Dict[str, Any],
    tree_increase_pct: float = 0.0,
    cooling_centers_added: int = 0,
    water_stations_added: int = 0,
    heat_alerts_enabled: bool = False
) -> Dict[str, Any]:
    """
    Simulates government climate resilience interventions and computes scenario score deltas.
    Calculates effect on Urban Environment Stress (U) and Adaptive Capacity Risk (A).
    """
    # 1. Base Vulnerability Score
    base_res = calculate_heat_vulnerability_score(**current_indicators)
    base_score = base_res["vulnerability_score"]

    # 2. Modify Indicators for Scenario
    sim_indicators = dict(current_indicators)
    
    # Tree canopy intervention effect
    if tree_increase_pct > 0:
        sim_indicators["tree_coverage_pct"] = round(sim_indicators.get("tree_coverage_pct", 5.1) + tree_increase_pct, 1)

    # Cooling center addition effect (reduces effective distance)
    if cooling_centers_added > 0:
        curr_dist = sim_indicators.get("cooling_center_dist_km", 3.2)
        new_dist = max(0.5, round(curr_dist / (1.0 + (cooling_centers_added * 0.5)), 1))
        sim_indicators["cooling_center_dist_km"] = new_dist

    # Heat alerts effect (reduces apparent sensitivity by improving response)
    if heat_alerts_enabled:
        sim_indicators["air_quality_idx"] = max(30.0, sim_indicators.get("air_quality_idx", 118.0) * 0.8)

    # 3. Recalculate Scenario Score
    scenario_res = calculate_heat_vulnerability_score(**sim_indicators)
    scenario_score = scenario_res["vulnerability_score"]
    score_delta = round(scenario_score - base_score, 1)

    pop_density = current_indicators.get("population_density_sq_mi", 8500.0)
    affected_pop = int(pop_density * 6.5)  # Approx residents in 6.5 sq mi zone

    return {
        "current_score": base_score,
        "current_risk_level": base_res["risk_level"],
        "scenario_score": scenario_score,
        "scenario_risk_level": scenario_res["risk_level"],
        "score_delta": score_delta,
        "percent_reduction": round((abs(score_delta) / base_score) * 100.0, 1) if base_score > 0 else 0.0,
        "affected_population": affected_pop,
        "applied_interventions": {
            "tree_increase_pct": tree_increase_pct,
            "cooling_centers_added": cooling_centers_added,
            "water_stations_added": water_stations_added,
            "heat_alerts_enabled": heat_alerts_enabled
        },
        "sub_score_deltas": {
            "heat_exposure": round(scenario_res["sub_scores"]["heat_exposure"]["score"] - base_res["sub_scores"]["heat_exposure"]["score"], 1),
            "population_sensitivity": round(scenario_res["sub_scores"]["population_sensitivity"]["score"] - base_res["sub_scores"]["population_sensitivity"]["score"], 1),
            "urban_environment": round(scenario_res["sub_scores"]["urban_environment"]["score"] - base_res["sub_scores"]["urban_environment"]["score"], 1),
            "adaptive_capacity": round(scenario_res["sub_scores"]["adaptive_capacity"]["score"] - base_res["sub_scores"]["adaptive_capacity"]["score"], 1)
        },
        "disclaimer": "Estimated planning scenario simulation based on index vulnerability modeling. Not a scientific physical fluid-dynamics forecast."
    }
