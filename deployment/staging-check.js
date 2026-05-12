import { readFile } from "node:fs/promises";
import { loadMockTelemetry, handleRequest } from "../backend/app.js";

const requiredEnv = [
  "AWS_REGION",
  "IOT_TOPIC",
  "SAGEMAKER_ENDPOINT_NAME"
];

const missingEnv = requiredEnv.filter((key) => !process.env[key]);
const telemetry = await loadMockTelemetry();
const health = await handleRequest("GET", "/health");
const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

const report = {
  app: packageJson.name,
  checks: {
    mockTelemetryRecords: telemetry.length,
    healthEndpoint: health.statusCode === 200,
    missingEnvironmentVariables: missingEnv
  },
  stagingReady: telemetry.length >= 6 && health.statusCode === 200
};

console.log(JSON.stringify(report, null, 2));

if (!report.stagingReady) {
  process.exitCode = 1;
}
