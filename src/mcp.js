import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditEvalOutput,
  compareModelOutputs,
  getSampleEvalCheck,
  getSampleHarden,
  getSampleMatrix,
  hardenEvalOutput,
  validateEvalInput,
} from "./evalEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "check_eval_output",
    description:
      "Deterministic AI output gate checking JSON validity, JSON Schema contract, slopsquatting npm/pip packages, fake CVEs/URLs, prompt leaks & refusal drift.",
    annotations: {
      title: "AI Output & Schema Gate",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        output: { type: "string", maxLength: 524288, description: "Raw LLM response text or JSON" },
        schema: { type: "object", description: "Optional JSON Schema to enforce" },
        expectJson: { type: "boolean", description: "Enforce strict JSON parsing" },
        requireCitations: { type: "boolean", description: "Require >=1 non-placeholder HTTPS citation" },
        sample: { type: "boolean", description: "Return calibrated broken JSON + slopsquatting sample" },
      },
    },
  },
  {
    name: "compare_model_migration",
    description:
      "Compare baseline vs candidate model outputs (e.g. DeepSeek to Gemini Flash migration) to detect dropped keys, type mutations, enum drift & bloat.",
    annotations: {
      title: "Model Migration Regression Matrix",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        baselineOutput: { type: "string", maxLength: 524288, description: "Baseline model JSON output" },
        candidateOutput: { type: "string", maxLength: 524288, description: "Candidate model JSON output" },
        schema: { type: "object", description: "Optional shared JSON Schema" },
        baselineModel: { type: "string", description: "Baseline model identifier" },
        candidateModel: { type: "string", description: "Candidate model identifier" },
        sample: { type: "boolean", description: "Return calibrated model migration drift sample" },
      },
    },
  },
  {
    name: "harden_eval_output",
    description:
      "Strip markdown fences, repair trailing-comma JSON, redact leaked secrets/prompt delimiters & emit a zero-dep Node retry parser wrapper.",
    annotations: {
      title: "Deterministic JSON Repair & Retry Compiler",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        output: { type: "string", maxLength: 524288, description: "Raw LLM response to repair" },
        schema: { type: "object", description: "Optional JSON Schema for property pruning & retry code" },
        sample: { type: "boolean", description: "Return calibrated JSON repair sample" },
      },
    },
  },
  {
    name: "get_evalgate_health",
    description: "Check EvalGate x402 service health, Base USDC treasury address & deterministic eval rule engine status.",
    annotations: {
      title: "EvalGate Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function runWithOptionalX402({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const paymentPayload = extractPaymentHeader(headers);
  if (paymentPayload) {
    const resourceUrl = `${baseUrl}${pathname}`;
    const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
    if (!settled.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description })) }],
      };
    }
  }
  const out = await runner();
  return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  const { id, method, params } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }
  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
    });
  }
  if (method === "ping") return jsonRpcResult(id, {});
  if (method === "tools/list") return jsonRpcResult(id, { tools: TOOL_LIST });

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "get_evalgate_health") {
      return jsonRpcResult(id, {
        content: [{ type: "text", text: JSON.stringify({ ok: true, service: SERVICE_ID, version: SERVICE_VERSION, canonicalUrl: CANONICAL_URL, tools: TOOL_LIST.length }, null, 2) }],
      });
    }

    if (name === "check_eval_output") {
      const err = validateEvalInput(args);
      if (err) return jsonRpcError(id, -32602, err);
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/eval/check",
        amountAtomic: PRICING.checkAtomic,
        description: "LLM Output, JSON Schema & Slopsquatting Gate ($0.002 Base USDC)",
        runner: async () => (args.sample ? getSampleEvalCheck("broken_json_slopsquat") : auditEvalOutput(args)),
      });
      return jsonRpcResult(id, res);
    }

    if (name === "compare_model_migration") {
      const err = validateEvalInput(args);
      if (err) return jsonRpcError(id, -32602, err);
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/eval/matrix",
        amountAtomic: PRICING.matrixAtomic,
        description: "Cross-Model Migration Regression Diff ($0.003 Base USDC)",
        runner: async () => (args.sample ? getSampleMatrix("model_migration_drift") : compareModelOutputs(args)),
      });
      return jsonRpcResult(id, res);
    }

    if (name === "harden_eval_output") {
      const err = validateEvalInput(args);
      if (err) return jsonRpcError(id, -32602, err);
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/eval/harden",
        amountAtomic: PRICING.hardenAtomic,
        description: "Deterministic LLM Output Repair & Retry Parser Compiler ($0.003 Base USDC)",
        runner: async () => (args.sample ? getSampleHarden("broken_json_slopsquat") : hardenEvalOutput(args)),
      });
      return jsonRpcResult(id, res);
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
