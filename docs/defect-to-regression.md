# Defect-to-Regression Workflow

A production issue should become a permanent regression test when it represents a repeatable product risk.

1. Capture the observable failure and expected behavior.
2. Reproduce it with synthetic data.
3. Identify the lowest stable test layer (API before UI when appropriate).
4. Add a failing regression test.
5. Confirm the product fix makes the test pass.
6. Add the test to CI.
7. Preserve logs/results for future diagnosis.
8. Periodically review duplicates and obsolete coverage.

This repository models that process with duplicate-invitation and authorization checks.
