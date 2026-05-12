# HVAC AI Predictive Maintenance

Staging-ready baseline for monitoring HVAC telemetry, detecting abnormal operation, predicting faults, and generating technician alerts.

## Modules

- AWS IoT Core ingestion: validates and normalizes device telemetry payloads.
- Predictive maintenance model: SageMaker endpoint adapter with deterministic local fallback rules for tests and staging dry-runs.
- Backend API: dependency-free Node HTTP server exposing health, telemetry, prediction, alert, and dashboard endpoints.
- Mobile dashboard data: compact equipment summaries designed for app display.
- Alert system: creates actionable technician alerts for high-risk predictions.
- Future integrations: placeholders documented for Trane Tracer, Carrier Symbio, LG ThinQ, Daikin IoT, and AutoCAD API.

## Quick Start

```powershell
node --version
npm test
npm run staging:check
npm start
```

The API starts on `http://localhost:3000` unless `PORT` is set.

## GitHub CI

GitHub Actions runs `npm test` and `npm run staging:check` on pushes to `main`, `staging`, and `codex/**`, plus pull requests into `main` or `staging`.

## API Endpoints

- `GET /health`
- `GET /api/telemetry/mock`
- `POST /api/iot/ingest`
- `POST /api/predict`
- `POST /api/alerts/evaluate`
- `GET /api/dashboard`

## Staging Notes

Copy `.env.example` to your staging secret manager or deployment environment and replace placeholder ARNs/domains before deploying.

## Project Structure

- `backend`: API server, request handlers, and alert service.
- `mobile`: dashboard data shaping for the mobile app.
- `iot-simulator`: IoT ingestion logic and mock HVAC telemetry.
- `ml-models`: SageMaker prediction adapter and local model fallback.
- `docs`: architecture and deployment documentation.
- `deployment`: staging readiness scripts.
