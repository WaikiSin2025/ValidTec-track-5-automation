# ValidTec Track 5 — Automation

A portfolio-ready regression automation repository that converts realistic production-risk scenarios into deterministic API tests executed locally and in GitHub Actions.

The demo uses a small built-in Node.js API so the repository is self-contained. The Postman collection covers an enterprise-style onboarding flow with positive, negative, authorization, entitlement, state-verification, and cleanup checks.

## What this demonstrates

- API regression design
- Postman collection structure
- Newman execution
- GitHub Actions CI
- Test-data creation and cleanup
- Negative and authorization testing
- Release-gate thinking
- Defect-to-regression workflow

## Scenario

```text
Health check
    ↓
Create organization
    ↓
Invite user
    ↓
Reject duplicate invitation
    ↓
Reject unauthorized invitation
    ↓
Assign active license
    ↓
Verify onboarding state
    ↓
Cleanup synthetic test data
```

## Quick start

Requires Node.js 20+.

```bash
npm install
npm run server
```

In another terminal:

```bash
npm run smoke
npm run newman
```

`npm run smoke` uses only Node's built-in `fetch` and validates the same critical flow without requiring Postman/Newman. `npm run newman` runs the portfolio Postman collection.

## CI

The GitHub Actions workflow:

1. Installs dependencies.
2. Starts the demo API.
3. Waits for `/health`.
4. Runs the native smoke test.
5. Runs the Postman collection with Newman.
6. Uploads the JUnit report as an artifact.

## Release gate

The example policy is:

- All onboarding P0 checks must pass.
- Authorization and duplicate-protection failures block release.
- Cleanup must succeed so test data does not contaminate later runs.

## Track 1 relationship

Track 1 can produce an approved `automation_spec.json`. Track 5 is the deterministic execution layer that implements those approved scenarios. See `docs/track1-handoff.md`.

## Disclaimer

This is an educational portfolio project. It contains only synthetic data and no employer code, customer information, production endpoints, secrets, or proprietary test cases.
