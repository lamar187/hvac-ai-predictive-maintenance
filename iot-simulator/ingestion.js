const EQUIPMENT_TYPES = new Set([
  "RTU",
  "WSHP",
  "chiller",
  "boiler",
  "pump",
  "cooling_tower"
]);

export function parseTelemetryMessage(message) {
  const payload = typeof message === "string" ? JSON.parse(message) : message;
  return normalizeTelemetry(payload);
}

export function normalizeTelemetry(payload) {
  const required = ["equipmentId", "equipmentType", "siteId", "timestamp"];
  for (const field of required) {
    if (!payload?.[field]) {
      throw new Error(`Telemetry missing required field: ${field}`);
    }
  }

  if (!EQUIPMENT_TYPES.has(payload.equipmentType)) {
    throw new Error(`Unsupported equipment type: ${payload.equipmentType}`);
  }

  const timestamp = new Date(payload.timestamp);
  if (Number.isNaN(timestamp.getTime())) {
    throw new Error("Telemetry timestamp is invalid");
  }

  return {
    ...payload,
    timestamp: timestamp.toISOString(),
    receivedAt: new Date().toISOString(),
    normalized: true
  };
}

export function buildIotIngestionRecord(topic, message) {
  if (!topic?.startsWith("hvac/telemetry/")) {
    throw new Error(`Unexpected IoT topic: ${topic}`);
  }

  const telemetry = parseTelemetryMessage(message);
  return {
    topic,
    partitionKey: `${telemetry.siteId}#${telemetry.equipmentId}`,
    telemetry
  };
}
