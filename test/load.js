import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 5,
  duration: "15s",
  // Permissive thresholds: they make k6 report p95 per endpoint; the gate against the baseline runs in CI.
  thresholds: {
    "http_req_duration{name:get_payment}": ["p(95)<5000"],
    "http_req_duration{name:transfer}": ["p(95)<5000"],
  },
};

const BASE = __ENV.BASE_URL || "http://localhost:3000";

export default function () {
  const got = http.get(`${BASE}/payments/42`, { tags: { name: "get_payment" } });
  check(got, { "lookup ok": (r) => r.status === 200 });
  const sent = http.post(
    `${BASE}/payments/transfer`,
    JSON.stringify({ from: 1, to: 2, amount: 25 }),
    { tags: { name: "transfer" }, headers: { "content-type": "application/json" } },
  );
  check(sent, { "transfer ok": (r) => r.status === 201 });
  sleep(0.2);
}

export function handleSummary(data) {
  return { "perf/summary.json": JSON.stringify({ metrics: data.metrics }) };
}
