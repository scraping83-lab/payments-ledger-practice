import { readFileSync, appendFileSync } from "node:fs";

const summary = JSON.parse(readFileSync("perf/summary.json", "utf8"));
const baseline = JSON.parse(readFileSync("perf/baseline.json", "utf8"));
const limit = (name) => Math.round(baseline.endpoints[name].p95_ms * baseline.threshold);

const rows = Object.keys(baseline.endpoints).map((name) => {
  const metric = summary.metrics[`http_req_duration{name:${name}}`];
  const p95 = Math.round(metric ? metric.values["p(95)"] : NaN);
  return { name, p95, limit: limit(name), pass: p95 <= limit(name) };
});

const table = [
  "| Endpoint | p95 (ms) | Limit (ms) | Result |",
  "|---|---|---|---|",
  ...rows.map((r) => `| ${r.name} | ${r.p95} | ${r.limit} | ${r.pass ? "pass" : "FAIL"} |`),
];
console.log(table.join("\n"));
appendFileSync(process.env.GITHUB_STEP_SUMMARY, table.join("\n") + "\n");

const failed = rows.filter((r) => !r.pass);
if (failed.length) {
  console.error(`Performance regression: ${failed.map((r) => `${r.name} p95 ${r.p95} ms > ${r.limit} ms`).join(", ")}`);
  process.exit(1);
}
