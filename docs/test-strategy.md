# Test Strategy

## Goal

Protect a critical enterprise onboarding flow with fast, repeatable API regression coverage.

## Coverage

| Area | Example control |
|---|---|
| Availability | `/health` returns 200 |
| Organization creation | Synthetic org can be created |
| Invitation | Admin can invite a user |
| Data integrity | Duplicate invitation returns 409 |
| Authorization | Viewer invitation attempt returns 403 |
| Entitlement | Product license becomes active |
| Workflow state | User reports `ready: true` only after invitation + license |
| Test hygiene | Synthetic organization data is removed |

## Release-gate example

P0 onboarding, authorization, and entitlement checks must pass before release. A failing cleanup step does not prove a product defect by itself, but it blocks the pipeline because contaminated test data reduces repeatability.
