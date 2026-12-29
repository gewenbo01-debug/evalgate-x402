#!/usr/bin/env node
import fs from "node:fs";
import readline from "node:readline";
import {
  auditEvalOutput,
  compareModelOutputs,
  generateEvalFixtures,
  getSampleEvalCheck,
  getSampleHarden,
  getSampleMatrix,
  hardenEvalOutput,
} from "../src/evalEngine.js";
import { handleMcpRequest } from "../src/mcp.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--stdin")) {
  const text = fs.readFileSync(0, "utf8");
  const out = auditEvalOutput({ output: text, expectJson: true });
  console.log(JSON.stringify(out, null, 2));
  if (out.verdict === "BLOCK") process.exitCode = 1;
} else if (args.includes("--check")) {
  const target = getArg("--check");
  const scenario = getArg("--scenario", "broken_json_slopsquat");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleEvalCheck(scenario), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const schemaPath = getArg("--schema");
    const schema = schemaPath && fs.existsSync(schemaPath) ? JSON.parse(fs.readFileSync(schemaPath, "utf8")) : null;
    const out = auditEvalOutput({ output: text, schema, expectJson: true });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--matrix")) {
  const baseFile = getArg("--baseline");
  const candFile = getArg("--candidate");
  if (args.includes("--sample") || !baseFile || !candFile) {
    console.log(JSON.stringify(getSampleMatrix("model_migration_drift"), null, 2));
  } else {
    const baselineOutput = fs.existsSync(baseFile) ? fs.readFileSync(baseFile, "utf8") : baseFile;
    const candidateOutput = fs.existsSync(candFile) ? fs.readFileSync(candFile, "utf8") : candFile;
    const out = compareModelOutputs({ baselineOutput, candidateOutput });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--harden")) {
  const target = getArg("--harden");
  if (args.includes("--sample") || !target) {
    console.log(JSON.stringify(getSampleHarden("broken_json_slopsquat"), null, 2));
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    console.log(JSON.stringify(hardenEvalOutput({ output: text }), null, 2));
  }
} else if (args.includes("--fixtures")) {
  console.log(JSON.stringify(generateEvalFixtures({ scenario: getArg("--fixtures", "all") }), null, 2));
} else {
  console.log(`EvalGate x402 CLI (https://evalgate.psyverse.fun)
Usage:
  evalgate-x402 --stdio
  cat response.json | evalgate-x402 --stdin
  evalgate-x402 --check <response.json> [--schema schema.json]
  evalgate-x402 --check --sample
  evalgate-x402 --matrix --sample
  evalgate-x402 --harden --sample
  evalgate-x402 --fixtures`);
}
