import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  auditEvalOutput,
  compareModelOutputs,
  generateEvalFixtures,
  getSampleEvalCheck,
  hardenEvalOutput,
  validateEvalInput,
} from "../src/evalEngine.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, evaluateTransferReceipt, signKitToken, verifyKitToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// 1. Deterministic engine checks
const broken = getSampleEvalCheck("broken_json_slopsquat");
assert.equal(broken.verdict, "BLOCK");
assert.ok(broken.findings.some((f) => f.ruleId === "EG-01"));
assert.ok(broken.findings.some((f) => f.ruleId === "EG-02"));
assert.ok(broken.findings.some((f) => f.ruleId === "EG-03"));
assert.ok(broken.findings.some((f) => f.ruleId === "EG-04"));

const migration = compareModelOutputs({
  baselineOutput: '{"verdict":"approve","riskScore":12,"tags":["a"]}',
  candidateOutput: '{"verdict":"approved","riskScore":"12"}',
  schema: {
    type: "object",
    required: ["verdict", "riskScore", "tags"],
    properties: {
      verdict: { type: "string", enum: ["approve", "reject"] },
      riskScore: { type: "number" },
      tags: { type: "array" },
    },
  },
});
assert.equal(migration.verdict, "BLOCK");
assert.equal(migration.migrationSafe, false);
assert.ok(migration.regressions.length >= 2);

const leak = getSampleEvalCheck("prompt_leak_refusal");
assert.equal(leak.verdict, "BLOCK");
assert.ok(leak.findings.some((f) => f.ruleId === "EG-05"));
assert.ok(leak.findings.some((f) => f.ruleId === "EG-06"));
assert.ok(leak.findings.some((f) => f.ruleId === "EG-07"));
assert.ok(leak.findings.some((f) => f.ruleId === "EG-09"));

const clean = getSampleEvalCheck("clean_structured_output");
assert.equal(clean.verdict, "ALLOW");
assert.equal(clean.riskScore, 0);
assert.equal(clean.readinessScore, 100);

const hardened = hardenEvalOutput({
  output: '```json\n{"summary":"verified","extra":"drop"}\n```',
  schema: {
    type: "object",
    required: ["summary"],
    additionalProperties: false,
    properties: { summary: { type: "string" } },
  },
});
assert.equal(hardened.postAudit.verdict, "ALLOW");
assert.equal(hardened.postAudit.riskScore, 0);
assert.ok(hardened.parserSnippet.includes("parseStrictModelJson"));

const fixtures = generateEvalFixtures({ scenario: "all" });
assert.equal(fixtures.fixturesCount, 4);
assert.ok(validateEvalInput({}));
assert.equal(validateEvalInput({ output: "{}" }), null);

// 2. ZIP, HMAC & Multi-chain verification checks
const zipBuf = buildZipBuffer();
assert.equal(zipBuf.readUInt32LE(0), 0x04034b50);
const tok = signKitToken({ txHash: "0x" + "a".repeat(64), chain: "base", symbol: "USDC", amountUsd: 19 });
assert.equal(verifyKitToken(tok).valid, true);
assert.equal(verifyKitToken(tok + "x").valid, false);

const polyReceipt = {
  status: "0x1",
  logs: [
    {
      address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      topics: [
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
        "0x" + "0".repeat(64),
        "0x000000000000000000000000240c74a953fc04fe8cd713c68b53e94d9b449f8c",
      ],
      data: "0x" + (19000000).toString(16).padStart(64, "0"),
    },
  ],
};
assert.equal(evaluateTransferReceipt({ receipt: polyReceipt, chainKey: "polygon" }).ok, true);

// 3. HTTP server & x402 / MCP integration checks
const server = http.createServer((req, res) => routeRequest(req, res));
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  const getPaths = [
    "/",
    "/icon.svg",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/.well-known/x402.json",
    "/.well-known/mcp.json",
    "/openapi.json",
    "/api/health",
    "/api/sample/check",
    "/api/sample/matrix",
    "/api/sample/harden",
    "/api/sample/fixtures",
    "/api/kit-manifest",
    "/api/sample-kit",
    "/badge.svg?scenario=broken_json_slopsquat",
    "/report?scenario=broken_json_slopsquat",
    "/guides/catch-llm-json-drift-and-model-migration-regressions",
  ];
  for (const p of getPaths) {
    const r = await fetch(`${base}${p}`);
    assert.equal(r.status, 200, `GET ${p} failed`);
    const h = await fetch(`${base}${p}`, { method: "HEAD" });
    assert.equal(h.status, 200, `HEAD ${p} failed`);
  }

  for (const paid of ["/api/eval/check", "/api/eval/matrix", "/api/eval/harden"]) {
    const r = await fetch(`${base}${paid}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ output: "npm install axois" }),
    });
    assert.equal(r.status, 402, `POST ${paid} should return 402`);
    assert.ok(r.headers.get("payment-required"), `POST ${paid} missing PAYMENT-REQUIRED`);
  }

  const fRes = await fetch(`${base}/api/eval/fixtures`);
  assert.equal(fRes.status, 402);
  assert.ok(fRes.headers.get("payment-required"));

  const mcpInit = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }),
  });
  assert.equal(mcpInit.status, 200);
  const initJson = await mcpInit.json();
  assert.equal(initJson.result.serverInfo.name, "io.github.gewenbo01-debug/evalgate-x402");

  const mcpTools = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
  });
  const toolsJson = await mcpTools.json();
  assert.equal(toolsJson.result.tools.length, 4);

  const cliCheck = spawnSync("node", ["bin/cli.mjs", "--check", "--sample"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.equal(cliCheck.status, 0);
  assert.equal(JSON.parse(cliCheck.stdout).verdict, "BLOCK");

  const stdioRes = spawnSync(
    "node",
    ["bin/cli.mjs", "--stdio"],
    {
      cwd: ROOT,
      input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }) + "\n",
      encoding: "utf8",
    }
  );
  assert.equal(stdioRes.status, 0);
  assert.equal(JSON.parse(stdioRes.stdout.trim()).result.tools.length, 4);

  console.log("EvalGate x402 verification passed (all unit, x402, MCP & CLI checks green)");
} finally {
  server.close();
}
