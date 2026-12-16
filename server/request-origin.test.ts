import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { after, before, test } from "node:test";
import express from "express";
import { createApiOriginGuard } from "./request-origin";

const app = express();
app.set("trust proxy", 1);
app.use("/api", createApiOriginGuard());
app.get("/api/read", (_req, res) => res.sendStatus(204));
app.get("/api/auth/captcha", (_req, res) => res.sendStatus(204));
app.get("/api/user/products", (_req, res) => res.sendStatus(204));
app.get("/api/crypto-deposits/test-payment/status", (_req, res) => res.sendStatus(204));
app.post("/api/write", (_req, res) => res.sendStatus(204));
app.post("/api/nowpayments/ipn", (_req, res) => res.sendStatus(204));
app.post("/api/webhook/westpay", (_req, res) => res.sendStatus(204));

let server: Server;
let baseUrl: string;

before(async () => {
  server = createServer(app);
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test("rejects state-changing requests when Origin is missing", async () => {
  const response = await fetch(`${baseUrl}/api/write`, { method: "POST" });
  assert.equal(response.status, 403);
});

test("rejects state-changing requests from a different origin", async () => {
  const response = await fetch(`${baseUrl}/api/write`, {
    method: "POST",
    headers: { Origin: "https://attacker.example" },
  });
  assert.equal(response.status, 403);
});

test("allows a state-changing request from the exact origin", async () => {
  const response = await fetch(`${baseUrl}/api/write`, {
    method: "POST",
    headers: { Origin: baseUrl },
  });
  assert.equal(response.status, 204);
});

test("checks forwarded scheme and host for proxied browser requests", async () => {
  const response = await fetch(`${baseUrl}/api/write`, {
    method: "POST",
    headers: {
      Origin: "https://app.example",
      "X-Forwarded-Host": "app.example",
      "X-Forwarded-Proto": "https",
    },
  });
  assert.equal(response.status, 204);
});

test("rejects a scheme mismatch even when the host matches", async () => {
  const response = await fetch(`${baseUrl}/api/write`, {
    method: "POST",
    headers: { Origin: baseUrl.replace("http:", "https:") },
  });
  assert.equal(response.status, 403);
});

test("allows normal read-only requests without Origin", async () => {
  const response = await fetch(`${baseUrl}/api/read`);
  assert.equal(response.status, 204);
});

test("protects session-mutating GET routes from cross-site requests", async () => {
  const response = await fetch(`${baseUrl}/api/auth/captcha`, {
    headers: { "Sec-Fetch-Site": "cross-site" },
  });
  assert.equal(response.status, 403);
});

test("allows stateful GETs only for same-origin browser requests", async () => {
  const sameOriginResponse = await fetch(`${baseUrl}/api/user/products`, {
    headers: { "Sec-Fetch-Site": "same-origin" },
  });
  assert.equal(sameOriginResponse.status, 204);

  const crossSiteResponse = await fetch(`${baseUrl}/api/crypto-deposits/test-payment/status`, {
    headers: { "Sec-Fetch-Site": "cross-site" },
  });
  assert.equal(crossSiteResponse.status, 403);
});

test("lets signed provider callbacks reach their own signature checks", async () => {
  const nowPaymentsResponse = await fetch(`${baseUrl}/api/nowpayments/ipn`, { method: "POST" });
  const westpayResponse = await fetch(`${baseUrl}/api/webhook/westpay`, { method: "POST" });
  assert.equal(nowPaymentsResponse.status, 204);
  assert.equal(westpayResponse.status, 204);
});
