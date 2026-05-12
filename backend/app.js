import { readFile } from "node:fs/promises";
import { buildIotIngestionRecord } from "../iot-simulator/ingestion.js";
import { predictFault } from "../ml-models/faultPredictor.js";
import { evaluateAlerts } from "./alerts/alertService.js";
import { buildDashboardSummary } from "../mobile/dashboard.js";

const telemetryPath = new URL("../iot-simulator/mock-telemetry.json", import.meta.url);

export async function handleRequest(method, path, body = null) {
  if (method === "GET" && path === "/health") {
    return json(200, { status: "ok", service: "hvac-ai-predictive-maintenance" });
  }

  if (method === "GET" && path === "/api/telemetry/mock") {
    return json(200, await loadMockTelemetry());
  }

  if (method === "POST" && path === "/api/iot/ingest") {
    const record = buildIotIngestionRecord(body.topic, body.message);
    return json(202, record);
  }

  if (method === "POST" && path === "/api/predict") {
    return json(200, await predictFault(body.telemetry));
  }

  if (method === "POST" && path === "/api/alerts/evaluate") {
    const telemetryById = new Map(body.telemetry.map((item) => [item.equipmentId, item]));
    return json(200, { alerts: evaluateAlerts(body.predictions, telemetryById) });
  }

  if (method === "GET" && path === "/api/dashboard") {
    const telemetry = await loadMockTelemetry();
    const predictions = await Promise.all(telemetry.map((item) => predictFault(item)));
    return json(200, buildDashboardSummary(telemetry, predictions));
  }

  return json(404, { error: "Not found" });
}

export async function loadMockTelemetry() {
  return JSON.parse(await readFile(telemetryPath, "utf8"));
}

function json(statusCode, body) {
  return { statusCode, headers: { "content-type": "application/json" }, body };
}
