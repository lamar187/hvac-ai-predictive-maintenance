export function buildDashboardSummary(telemetryItems, predictions = []) {
  const predictionsById = new Map(predictions.map((prediction) => [prediction.equipmentId, prediction]));
  const cards = telemetryItems.map((telemetry) => {
    const prediction = predictionsById.get(telemetry.equipmentId);
    return {
      equipmentId: telemetry.equipmentId,
      equipmentType: telemetry.equipmentType,
      siteId: telemetry.siteId,
      status: prediction?.severity ?? "normal",
      riskScore: prediction?.riskScore ?? 0,
      faultType: prediction?.faultType ?? "normal_operation",
      primaryMetric: primaryMetricFor(telemetry),
      updatedAt: telemetry.timestamp
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    totals: {
      equipment: cards.length,
      critical: cards.filter((card) => card.status === "critical").length,
      warning: cards.filter((card) => card.status === "warning").length,
      normal: cards.filter((card) => card.status === "normal").length
    },
    cards: cards.sort((a, b) => b.riskScore - a.riskScore)
  };
}

function primaryMetricFor(telemetry) {
  const metricMap = {
    RTU: ["supplyAirTempF", "Supply air"],
    WSHP: ["loopWaterTempF", "Loop water"],
    chiller: ["leavingWaterTempF", "Leaving water"],
    boiler: ["supplyWaterTempF", "Supply water"],
    pump: ["bearingTempF", "Bearing temp"],
    cooling_tower: ["basinTempF", "Basin temp"]
  };

  const [field, label] = metricMap[telemetry.equipmentType] ?? ["runtimeHours", "Runtime"];
  return {
    label,
    value: telemetry[field],
    unit: field.endsWith("TempF") ? "F" : ""
  };
}
