import test from "node:test";
import assert from "node:assert/strict";
import { buildDashboardSummary } from "../mobile/dashboard.js";

test("builds mobile dashboard cards for HVAC equipment", () => {
  const summary = buildDashboardSummary([
    { equipmentId: "RTU-101", equipmentType: "RTU", siteId: "SITE-ATL-01", timestamp: "2026-05-11T12:00:00.000Z", supplyAirTempF: 58 },
    { equipmentId: "PMP-03", equipmentType: "pump", siteId: "SITE-ATL-01", timestamp: "2026-05-11T12:04:00.000Z", bearingTempF: 174 }
  ], [
    { equipmentId: "PMP-03", severity: "critical", riskScore: 0.82, faultType: "bearing_overheating" }
  ]);

  assert.equal(summary.totals.equipment, 2);
  assert.equal(summary.totals.critical, 1);
  assert.equal(summary.cards[0].equipmentId, "PMP-03");
  assert.equal(summary.cards[0].primaryMetric.label, "Bearing temp");
});
