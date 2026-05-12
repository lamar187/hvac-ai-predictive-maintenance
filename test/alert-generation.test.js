import test from "node:test";
import assert from "node:assert/strict";
import { createAlert, evaluateAlerts } from "../backend/alerts/alertService.js";

test("creates technician alert for critical prediction", () => {
  const telemetry = { equipmentId: "PMP-03", timestamp: "2026-05-11T12:04:00.000Z" };
  const alert = createAlert({
    equipmentId: "PMP-03",
    siteId: "SITE-ATL-01",
    severity: "critical",
    riskScore: 0.82,
    faultType: "bearing_overheating"
  }, telemetry);

  assert.equal(alert.severity, "critical");
  assert.match(alert.message, /82% risk/);
  assert.ok(alert.channelTargets.includes("mobile_push"));
});

test("does not alert for normal prediction", () => {
  const alert = createAlert({
    equipmentId: "RTU-101",
    siteId: "SITE-ATL-01",
    severity: "normal",
    riskScore: 0.1,
    faultType: "normal_operation"
  }, { timestamp: "2026-05-11T12:00:00.000Z" });

  assert.equal(alert, null);
});

test("evaluates only predictions that require alerts", () => {
  const telemetryById = new Map([
    ["PMP-03", { equipmentId: "PMP-03", timestamp: "2026-05-11T12:04:00.000Z" }]
  ]);

  const alerts = evaluateAlerts([
    { equipmentId: "PMP-03", siteId: "SITE-ATL-01", severity: "critical", riskScore: 0.9, faultType: "bearing_overheating" },
    { equipmentId: "RTU-101", siteId: "SITE-ATL-01", severity: "normal", riskScore: 0.1, faultType: "normal_operation" }
  ], telemetryById);

  assert.equal(alerts.length, 1);
});
