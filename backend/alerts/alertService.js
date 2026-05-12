export function shouldAlert(prediction) {
  return prediction.severity === "critical" || prediction.riskScore >= 0.75;
}

export function createAlert(prediction, telemetry) {
  if (!shouldAlert(prediction)) {
    return null;
  }

  return {
    alertId: `${prediction.equipmentId}-${Date.now()}`,
    equipmentId: prediction.equipmentId,
    siteId: prediction.siteId,
    severity: prediction.severity,
    faultType: prediction.faultType,
    message: `${prediction.equipmentId} has ${Math.round(prediction.riskScore * 100)}% risk of ${prediction.faultType}.`,
    recommendedAction: recommendedAction(prediction.faultType),
    channelTargets: ["mobile_push", "email", "sms"],
    telemetryTimestamp: telemetry.timestamp,
    createdAt: new Date().toISOString()
  };
}

export function evaluateAlerts(predictions, telemetryById) {
  return predictions
    .map((prediction) => createAlert(prediction, telemetryById.get(prediction.equipmentId)))
    .filter(Boolean);
}

function recommendedAction(faultType) {
  const actions = {
    restricted_airflow: "Inspect filters, belts, economizer position, and supply fan operation.",
    bearing_or_balance_issue: "Check bearings, alignment, fan wheel balance, and motor mounts.",
    condenser_fouling: "Inspect condenser tubes/coils, water treatment, and flow rate.",
    bearing_overheating: "Inspect lubrication, coupling alignment, and pump bearing condition.",
    recurring_alarm_pattern: "Review alarm history and verify root cause before reset.",
    loop_temperature_excursion: "Check loop setpoint, heat rejection, and water flow.",
    combustion_efficiency_issue: "Inspect burner tuning, draft, and heat exchanger condition."
  };

  return actions[faultType] ?? "Inspect equipment and verify sensor readings.";
}
