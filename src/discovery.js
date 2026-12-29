import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  EVALGATE_GUIDES,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { generateEvalFixtures, getSampleEvalCheck, getSampleHarden, getSampleMatrix } from "./evalEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/eval/check`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Deterministic LLM output, JSON Schema, slopsquatting package, fake CVE & prompt-leak audit ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.checkAtomic,
        "LLM Output, JSON Schema & Slopsquatting Gate ($0.002 Base USDC)",
        `${baseUrl}/api/eval/check`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/eval/matrix`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Cross-model migration regression diff comparing baseline vs candidate output for key drops, type drift & bloat ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.matrixAtomic,
        "Cross-Model Migration Regression Diff ($0.003 Base USDC)",
        `${baseUrl}/api/eval/matrix`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/eval/harden`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Repair markdown-fenced/trailing-comma JSON, redact leaked secrets & compile a Node retry parser ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.hardenAtomic,
        "Deterministic LLM Output Repair & Retry Parser Compiler ($0.003 Base USDC)",
        `${baseUrl}/api/eval/harden`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/eval/fixtures`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Generate 4 calibrated AI output regression, slopsquatting & model-migration drift test fixtures ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated LLM Regression & Hallucination Fixtures ($0.002 Base USDC)",
        `${baseUrl}/api/eval/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Deterministic AI Output, JSON Schema, Slopsquatting & Model-Migration Gate`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/check`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Deterministic sub-5ms AI output, JSON Schema, slopsquatting & model-migration regression gate via x402 ($0.002), Streamable HTTP MCP & CLI.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
    x402: {
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      endpoints: [
        { path: "/api/eval/check", method: "POST", priceUsd: "0.002", amountAtomic: PRICING.checkAtomic },
        { path: "/api/eval/matrix", method: "POST", priceUsd: "0.003", amountAtomic: PRICING.matrixAtomic },
        { path: "/api/eval/harden", method: "POST", priceUsd: "0.003", amountAtomic: PRICING.hardenAtomic },
        { path: "/api/eval/fixtures", method: "GET", priceUsd: "0.002", amountAtomic: PRICING.fixturesAtomic },
      ],
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleCheck = getSampleEvalCheck("broken_json_slopsquat");
  const sampleMatrix = getSampleMatrix("model_migration_drift");
  const sampleHarden = getSampleHarden("broken_json_slopsquat");
  const sampleFixtures = generateEvalFixtures({ scenario: "all" });

  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "Deterministic AI Output, JSON Schema, Slopsquatting & Model-Migration Regression Gate via x402 ($0.002) & MCP.",
      contact: { name: "Psyverse", url: PAYMENT_PORTAL },
      "x-guidance": `1. Test FREE /api/health, /api/sample/check, /api/sample/matrix, /api/sample/harden, /api/sample/fixtures, or /mcp first. 2. Paid x402 routes require EIP-3009 Base USDC to ${PAY_TO_ADDRESS} via PAYMENT-SIGNATURE ($0.002-$0.003). 3. Self-host the $19 EvalGate Kit via POST /api/verify-tx.`,
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and endpoint pricing",
          security: [],
          responses: { "200": { description: "Healthy service status JSON" } },
        },
      },
      "/api/sample/check": {
        get: {
          operationId: "getSampleEvalCheck",
          summary: "Free calibrated broken JSON, slopsquatting & fake CVE eval sample",
          security: [],
          responses: { "200": { description: "Deterministic eval check JSON" } },
        },
      },
      "/api/sample/matrix": {
        get: {
          operationId: "getSampleEvalMatrix",
          summary: "Free calibrated DeepSeek-to-Flash model migration regression diff sample",
          security: [],
          responses: { "200": { description: "Deterministic model migration matrix JSON" } },
        },
      },
      "/api/sample/harden": {
        get: {
          operationId: "getSampleEvalHarden",
          summary: "Free calibrated JSON repair & retry parser compiler sample",
          security: [],
          responses: { "200": { description: "Repaired JSON and retry parser snippet" } },
        },
      },
      "/api/sample/fixtures": {
        get: {
          operationId: "getSampleEvalFixtures",
          summary: "Free calibrated LLM regression chaos fixtures",
          security: [],
          responses: { "200": { description: "Regression chaos fixtures JSON" } },
        },
      },
      "/api/eval/check": {
        post: {
          operationId: "checkEvalOutput",
          summary: "Audit LLM output for broken JSON, schema violations, slopsquatting & prompt leaks ($0.002 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    output: { type: "string" },
                    schema: { type: "object" },
                    expectJson: { type: "boolean" },
                    requireCitations: { type: "boolean" },
                  },
                },
                example: {
                  output: '```json\n{"summary":"ok","install":"npm install axois"}\n```',
                  expectJson: true,
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Deterministic eval audit JSON",
              content: { "application/json": { example: sampleCheck } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/eval/matrix": {
        post: {
          operationId: "compareModelMigration",
          summary: "Compare baseline vs candidate model outputs for schema drift, type changes & bloat ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.003",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    baselineOutput: { type: "string" },
                    candidateOutput: { type: "string" },
                    schema: { type: "object" },
                  },
                },
                example: {
                  baselineOutput: '{"verdict":"approve","riskScore":12}',
                  candidateOutput: '{"verdict":"approved","riskScore":"12"}',
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Cross-model migration regression JSON",
              content: { "application/json": { example: sampleMatrix } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/eval/harden": {
        post: {
          operationId: "hardenEvalOutput",
          summary: "Repair markdown-fenced/trailing-comma JSON, redact leaks & generate Node retry parser ($0.003 Base USDC)",
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.003",
            currency: "USDC",
            network: "eip155:8453",
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    output: { type: "string" },
                    schema: { type: "object" },
                  },
                },
                example: {
                  output: '```json\n{"summary":"ok",}\n```',
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Repaired output & retry parser JSON",
              content: { "application/json": { example: sampleHarden } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
      "/api/eval/fixtures": {
        get: {
          operationId: "getEvalFixtures",
          summary: "Generate calibrated AI output regression & slopsquatting chaos fixtures ($0.002 Base USDC)",
          parameters: [
            {
              name: "scenario",
              in: "query",
              required: false,
              schema: { type: "string", default: "all" },
              description: "Fixture scenario key or 'all'",
            },
          ],
          "x-payment-info": {
            protocols: ["x402"],
            pricingMode: "fixed",
            price: "0.002",
            currency: "USDC",
            network: "eip155:8453",
          },
          responses: {
            "200": {
              description: "Eval regression chaos fixtures JSON",
              content: { "application/json": { example: sampleFixtures } },
            },
            "402": { description: "Payment Required (x402 EIP-3009 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic sub-5ms AI Output, JSON Schema, Slopsquatting & Model-Migration Regression Gate (Base USDC x402 + Streamable HTTP MCP + Zero-Network CLI).

- Live Web: ${baseUrl}/
- Remote MCP: ${baseUrl}/mcp
- x402 Discovery: ${baseUrl}/.well-known/x402.json
- OpenAPI 3.1: ${baseUrl}/openapi.json
- GitHub: ${GITHUB_REPO_URL}
- CLI: npx -y github:gewenbo01-debug/evalgate-x402 --check --sample

## Free Endpoints
- GET ${baseUrl}/api/health
- GET ${baseUrl}/api/sample/check
- GET ${baseUrl}/api/sample/matrix
- GET ${baseUrl}/api/sample/harden
- GET ${baseUrl}/api/sample/fixtures
- GET ${baseUrl}/api/sample-kit

## Paid x402 Endpoints (Base USDC eip155:8453 -> ${PAY_TO_ADDRESS})
- POST ${baseUrl}/api/eval/check ($0.002)
- POST ${baseUrl}/api/eval/matrix ($0.003)
- POST ${baseUrl}/api/eval/harden ($0.003)
- GET ${baseUrl}/api/eval/fixtures ($0.002)

## Guides
${EVALGATE_GUIDES.map((g) => `- ${baseUrl}/guides/${g.slug}: ${g.title}`).join("\n")}
`;
}
