const HIGH_RISK_THRESHOLD = 0.75;
const MEDIUM_RISK_THRESHOLD = 0.45;

export async function predictFault(telemetry, sageMakerClient = null) {
  if (sageMakerClient) {
    return invokeSageMakerPrediction(telemetry, sageMakerClient);
  }

  return localHeuristicPrediction(telemetry);
}

export async function invokeSageMakerPrediction(telemetry, sageMakerClient) {
  const response = await sageMakerClient.invokeEndpoint({
    EndpointName: process.env.SAGEMAKER_ENDPOINT_NAME,
    Body: JSON.stringify(telemetry),
    ContentType: "application/json"
  });

  const body = typeof response.Body === "string"
    ? response.Body
    : Buffer.from(response.Body).toString("utf8");

  return normalizePrediction(JSON.parse(body), telemetry);
}

export function localHeuristicPrediction(telemetry) {
  const signals = scoreSignals(telemetry);
  const riskScore = Math.min(0.99, signals.reduce((sum, signal) => sum + signal.score, 0));
  const faultType = signals[0]?.faultType ?? "normal_operation";

  return normalizePrediction({
    equipmentId: telemetry.equipmentId,
    riskScore,
    faultType,
    confidence: riskScore >= HIGH_RISK_THRESHOLD ? 0.88 : 0.72,
    drivers: signals.map((signal) => signal.reason)
  }, telemetry);
}

export function normalizePrediction(prediction, telemetry) {
  const riskScore = Number(prediction.riskScore ?? prediction.risk_score ?? 0);
  return {
    equipmentId: prediction.equipmentId ?? telemetry.equipmentId,
    equipmentType: telemetry.equipmentType,
    siteId: telemetry.siteId,
    riskScore,
    severity: severityForRisk(riskScore),
    faultType: prediction.faultType ?? prediction.fault_type ?? "unknown",
    confidence: Number(prediction.confidence ?? 0),
    drivers: prediction.drivers ?? [],
    predictedAt: new Date().toISOString()
  };
}

export function severityForRisk(riskScore) {
  if (riskScore >= HIGH_RISK_THRESHOLD) return "critical";
  if (riskScore >= MEDIUM_RISK_THRESHOLD) return "warning";
  return "normal";
}

function scoreSignals(telemetry) {
  const signals = [];
  const add = (condition, score, faultType, reason) => {
    if (condition) signals.push({ score, faultType, reason });
  };

  add(telemetry.filterPressureDropInWc > 1.4, 0.32, "restricted_airflow", "High filter pressure drop");
  add(telemetry.fanVibrationIps > 0.28 || telemetry.vibrationIps > 0.28, 0.38, "bearing_or_balance_issue", "High vibration");
  add(telemetry.condenserApproachF > 7, 0.28, "condenser_fouling", "Elevated condenser approach");
  add(telemetry.bearingTempF > 165, 0.27, "bearing_overheating", "Bearing temperature above threshold");
  add(telemetry.alarmCount24h >= 3, 0.21, "recurring_alarm_pattern", "Repeated alarms in last 24 hours");
  add(telemetry.loopWaterTempF > 90, 0.18, "loop_temperature_excursion", "Loop water temperature above target");
  add(telemetry.stackTempF > 380, 0.2, "combustion_efficiency_issue", "High stack temperature");

  return signals.sort((a, b) => b.score - a.score);
}
