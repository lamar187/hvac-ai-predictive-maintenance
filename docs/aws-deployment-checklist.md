# AWS Staging Deployment Checklist

## Account and Environments

- Confirm staging AWS account, region, VPC, subnets, and security groups.
- Store `.env.example` values in AWS Secrets Manager or SSM Parameter Store.
- Create least-privilege IAM roles for API runtime, IoT ingestion, SageMaker invocation, and notifications.

## AWS IoT Core

- Create staging IoT thing policy with publish permission for `hvac/telemetry/*`.
- Configure certificate provisioning and rotation process.
- Route telemetry topic to the backend ingestion target or an intermediate queue.
- Add dead-letter handling for malformed payloads.

## SageMaker

- Package and register the predictive maintenance model artifact.
- Deploy staging endpoint named `hvac-fault-predictor-staging`.
- Enable endpoint invocation logs and model latency metrics.
- Define rollback plan to the previous model version.

## Backend API

- Build and deploy the Node service to ECS, Lambda, or App Runner.
- Set `NODE_ENV=staging`, `AWS_REGION`, `IOT_TOPIC`, and `SAGEMAKER_ENDPOINT_NAME`.
- Expose `/health` through the load balancer or gateway health check.
- Enable structured logs, request IDs, and CloudWatch alarms for 4xx/5xx spikes.

## Alerts and Notifications

- Create SNS topic or notification provider credentials for staging technicians.
- Verify email/SMS/mobile push routing with test recipients only.
- Confirm alert deduplication rules before production.

## Mobile Dashboard

- Point the staging mobile build at the staging API base URL.
- Verify dashboard cards render RTUs, WSHPs, chillers, boilers, pumps, and cooling towers.
- Confirm critical and warning states are visually distinct and accessible.

## Future Integrations

- Keep Trane Tracer, Carrier Symbio, LG ThinQ, Daikin IoT, and AutoCAD API credentials disabled until scoped integration tests exist.
- Document vendor API rate limits, auth flow, and data ownership before enabling.

## Release Gate

- `npm test` passes.
- `npm run staging:check` passes with staging environment variables configured.
- Synthetic telemetry can flow from IoT ingestion to prediction to alert generation.
- Rollback steps and on-call contacts are documented.
