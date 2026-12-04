# payments-ledger

A small ledger API for card transfers: look up a payment, settle a transfer, four functional tests. The load test in `test/load.js` exists but nothing runs it in CI, so a slow change ships first and gets noticed by customers.

- `npm test` runs the functional tests (Node test runner, no dependencies).
- `test/load.js` is the k6 smoke test (5 virtual users, 15 seconds, two endpoints).
- `perf/baseline.json` holds the accepted p95 latency per endpoint and the allowed ratio (1.2x).
- `perf/compare.mjs` turns a k6 summary into a pass/fail table against the baseline (added in this task).
- `.github/workflows/perf-gate.yml` runs the API and the load test on every pull request, every push to main and nightly (added in this task).
