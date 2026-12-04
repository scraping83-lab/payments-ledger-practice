import { createServer } from "node:http";

const accounts = new Map([
  [1, { id: 1, owner: "Ada", balance: 500, currency: "USD" }],
  [2, { id: 2, owner: "Linus", balance: 300, currency: "USD" }],
]);

const ledger = new Map([[42, { id: 42, from: 1, to: 2, amount: 25, status: "settled" }]]);

function json(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

export function createApp() {
  return createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    if (url.pathname === "/health") {
      return json(response, 200, { status: "ok" });
    }
    if (url.pathname.startsWith("/payments/") && request.method === "GET") {
      const id = Number(url.pathname.split("/")[2]);
      const entry = ledger.get(id);
      return entry ? json(response, 200, entry) : json(response, 404, { error: "not found" });
    }
    if (url.pathname === "/payments/transfer" && request.method === "POST") {
      let body = "";
      for await (const chunk of request) body += chunk;
      const { from, to, amount } = JSON.parse(body || "{}");
      if (![from, to].every((id) => accounts.has(id)) || !(amount > 0)) {
        return json(response, 400, { error: "invalid transfer" });
      }
      // Settlement work: a small deterministic CPU loop, no I/O.
      let checksum = 0;
      for (let i = 0; i < 20000; i++) checksum = (checksum * 31 + i) % 1000003;
      await new Promise((resolve) => setTimeout(resolve, 400));
      const id = ledger.size + 100;
      ledger.set(id, { id, from, to, amount, status: "settled", checksum });
      return json(response, 201, { id, status: "settled" });
    }
    response.writeHead(404);
    response.end();
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createApp().listen(Number(process.env.PORT || 3000), () => console.log("payments-ledger listening"));
}
