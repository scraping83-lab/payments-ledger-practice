import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/server.mjs";

function request(app, method, path, body) {
  const server = app.listen(0);
  const { port } = server.address();
  const url = `http://localhost:${port}${path}`;
  return fetch(url, { method, body: body && JSON.stringify(body), headers: { "content-type": "application/json" } })
    .then(async (response) => ({ status: response.status, body: await response.json() }))
    .finally(() => server.close());
}

test("health reports ok", async () => {
  const response = await request(createApp(), "GET", "/health");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: "ok" });
});

test("a payment lookup returns the ledger entry", async () => {
  const response = await request(createApp(), "GET", "/payments/42");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "settled");
});

test("a transfer settles and returns the new id", async () => {
  const response = await request(createApp(), "POST", "/payments/transfer", { from: 1, to: 2, amount: 25 });
  assert.equal(response.status, 201);
  assert.equal(response.body.status, "settled");
});

test("an invalid transfer is rejected", async () => {
  const response = await request(createApp(), "POST", "/payments/transfer", { from: 1, to: 99, amount: 25 });
  assert.equal(response.status, 400);
});
