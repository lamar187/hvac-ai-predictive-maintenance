import test from "node:test";
import assert from "node:assert/strict";
import { localHeuristicPrediction, predictFault } from "../ml-models/faultPredictor.js";

test("predicts critical condenser fouling for abnormal chiller telemetry", () => {
  const prediction = localHeuristicPrediction({
    equipmentId: "CH-01",
    equipmentType: "chiller",
    siteId: "SITE-ATL-01",
    condenserApproachF: 9,
    alarmCount24h: 3
  });

  assert.equal(prediction.severity, "warning");
  assert.equal(prediction.faultType, "condenser_fouling");
  assert.ok(prediction.riskScore >= 0.45);
});

test("uses SageMaker client adapter when provided", async () => {
  const prediction = await predictFault({
    equipmentId: "PMP-03",
    equipmentType: "pump",
    siteId: "SITE-ATL-01"
  }, {
    async invokeEndpoint() {
      return {
        Body: JSON.stringify({
          riskScore: 0.84,
          faultType: "bearing_overheating",
          confidence: 0.91
        })
      };
    }
  });

  assert.equal(prediction.severity, "critical");
  assert.equal(prediction.faultType, "bearing_overheating");
});
