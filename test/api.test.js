import test from "node:test";
import assert from "node:assert/strict";
import { handleRequest } from "../backend/app.js";

test("health endpoint reports service readiness", async () => {
  const response = await handleRequest("GET", "/health");

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.status, "ok");
});

test("mock telemetry endpoint returns equipment fixtures", async () => {
  const response = await handleRequest("GET", "/api/telemetry/mock");

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.length, 6);
});

test("prediction endpoint returns normalized prediction", async () => {
  const response = await handleRequest("POST", "/api/predict", {
    telemetry: {
      equipmentId: "CT-02",
      equipmentType: "cooling_tower",
      siteId: "SITE-ATL-01",
      fanVibrationIps: 0.32,
      alarmCount24h: 3
    }
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.severity, "warning");
});

test("unknown route returns 404", async () => {
  const response = await handleRequest("GET", "/missing");

  assert.equal(response.statusCode, 404);
});
