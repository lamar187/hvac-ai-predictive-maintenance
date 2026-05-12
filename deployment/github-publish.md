# GitHub Publish Notes

The project is ready to publish once a GitHub repository is available to this workspace.

## Recommended Repository

- Owner: `lamar187`
- Repository name: `hvac-ai-predictive-maintenance`
- Default branch: `main`
- Optional staging branch: `staging`

## Before Push

Run:

```powershell
npm test
npm run staging:check
```

## Repository Settings

- Require the `CI / Test and staging readiness` workflow before merging to `main`.
- Protect `main`; use pull requests from `codex/*` or feature branches.
- Store AWS deployment values in GitHub Actions secrets or AWS-native secret stores.
- Do not commit real `.env` files, AWS keys, SageMaker credentials, IoT certificates, or vendor API tokens.

## Suggested First Commit Message

```text
Prepare HVAC predictive maintenance app for staging
```

