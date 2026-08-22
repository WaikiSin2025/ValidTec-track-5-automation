# Track 1 → Track 5 Handoff

Track 1 produces an approved automation specification. Track 5 implements those approved scenarios as deterministic tests.

Example mapping:

| Track 1 field | Track 5 implementation |
|---|---|
| `scenario_id` | Postman request/test name or test metadata |
| `setup` | Pre-request data creation |
| `actions` | HTTP request(s) |
| `assertions` | Postman `pm.test` checks |
| `priority` | CI release-gate classification |
| `evidence` | Newman CLI/JUnit artifact |

The important architectural rule is that the LLM/agent does not decide whether the API test passed. The deterministic test runner does.
