import test from "node:test";
import assert from "node:assert/strict";
import { buildIotIngestionRecord, parseTelemetryMessage } from "../iot-simulator/ingestion.js";

test("parses and normalizes HVAC telemetry from AWS IoT payload", () => {
  const telemetry = parseTelemetryMessage(JSON.stringify({
    equipmentId: "RTU-101",
    equipmentType: "RTU",
    siteId: "SITE-ATL-01",
    timestamp: "2026-05-11T12:00:00Z"
  }));

  assert.equal(telemetry.normalized, true);
  assert.equal(telemetry.timestamp, "2026-05-11T12:00:00.000Z");
});

test("builds an IoT ingestion record with partition key", () => {
  const record = buildIotIngestionRecord("hvac/telemetry/RTU-101", {
    equipmentId: "RTU-101",
    equipmentType: "RTU",
    siteId: "SITE-ATL-01",
    timestamp: "2026-05-11T12:00:00Z"
  });

  assert.equal(record.partitionKey, "SITE-ATL-01#RTU-101");
});

test("rejects unsupported equipment types", () => {
  assert.throws(() => parseTelemetryMessage({
    equipmentId: "X-1",
    equipmentType: "unknown",
    siteId: "SITE-ATL-01",
    timestamp: "2026-05-11T12:00:00Z"
  }), /Unsupported equipment type/);
});
