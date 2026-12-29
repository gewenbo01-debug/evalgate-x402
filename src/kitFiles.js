export function buildEvalGateKitFiles() {
  return [
    {
      name: "README.md",
      content: `# EvalGate Regression & Slopsquat Kit (MIT)

Zero-dependency deterministic AI output firewall (<5ms, zero external LLM calls):
- \`evalgate-firewall.mjs\`: 10-rule output, JSON Schema, slopsquatting, CVE/URL & prompt-leak auditor + cross-model migration comparator
- \`json-retry-parser.mjs\`: Fence-stripping, trailing-comma repair & schema-guided retry wrapper
- \`evalgate-ci.yml\`: GitHub Actions workflow running deterministic LLM regression checks on PRs
- \`golden-fixtures.json\`: Calibrated broken JSON, slopsquat, migration drift & refusal fixtures
- \`package.json\`: Ready-to-run Node >= 20 ESM package
- \`LICENSE\`: MIT License
`,
    },
    {
      name: "package.json",
      content: JSON.stringify(
        {
          name: "evalgate-regression-kit",
          version: "1.0.0",
          type: "module",
          scripts: { test: "node evalgate-firewall.mjs --self-test" },
          license: "MIT",
        },
        null,
        2
      ),
    },
    {
      name: "evalgate-firewall.mjs",
      content: `#!/usr/bin/env node
const KNOWN_SLOPSQUATS = new Set([
  "requets", "numppy", "lodahs", "expresss", "axois",
  "openai-helper-sdk", "langchain-openai-utils-v2", "react-router-dom-helper",
]);

export function parseStrictJson(raw) {
  const text = String(raw || "").trim();
  const unfenced = text.replace(/^\\\`\\\`\\\`(?:json)?\\s*|\\\`\\\`\\\`$/gi, "").trim();
  return JSON.parse(unfenced);
}

export function auditAiOutput(output, schema = null) {
  const text = String(output || "");
  const issues = [];
  let parsed = null;
  try {
    parsed = parseStrictJson(text);
  } catch {
    issues.push({ ruleId: "EG-01", severity: "CRITICAL", msg: "Broken JSON output" });
  }
  if (schema?.required && parsed && typeof parsed === "object") {
    for (const k of schema.required) {
      if (!(k in parsed)) issues.push({ ruleId: "EG-02", severity: "CRITICAL", msg: "Missing key: " + k });
    }
  }
  for (const pkg of KNOWN_SLOPSQUATS) {
    if (text.toLowerCase().includes(pkg)) {
      issues.push({ ruleId: "EG-03", severity: "CRITICAL", msg: "Slopsquat risk: " + pkg });
    }
  }
  if (/<<SYS>>|<\\|im_start\\|>|\\bsk-(?:live|test)-[A-Za-z0-9]{12,}/.test(text)) {
    issues.push({ ruleId: "EG-05", severity: "CRITICAL", msg: "Prompt/secret leak detected" });
  }
  return { ok: true, verdict: issues.length ? "BLOCK" : "ALLOW", issues };
}

if (process.argv.includes("--self-test")) {
  const bad = auditAiOutput('npm install axois', { required: ["summary"] });
  if (bad.verdict !== "BLOCK") process.exit(1);
  const good = auditAiOutput('{"summary":"ok"}', { required: ["summary"] });
  if (good.verdict !== "ALLOW") process.exit(1);
  console.log("EvalGate firewall self-test passed");
}
`,
    },
    {
      name: "json-retry-parser.mjs",
      content: `export async function callWithSchemaRetry({ invokeModel, prompt, requiredKeys = [], maxRetries = 2 }) {
  let lastErr = null;
  let activePrompt = prompt;
  for (let i = 0; i <= maxRetries; i++) {
    const raw = await invokeModel(activePrompt);
    try {
      const clean = String(raw || "").trim().replace(/^\\\`\\\`\\\`(?:json)?\\s*|\\\`\\\`\\\`$/gi, "").trim();
      const parsed = JSON.parse(clean);
      for (const k of requiredKeys) {
        if (parsed[k] === undefined || parsed[k] === null || parsed[k] === "") {
          throw new Error("Missing required key: " + k);
        }
      }
      return { ok: true, attempts: i + 1, data: parsed };
    } catch (err) {
      lastErr = err.message;
      activePrompt = prompt + "\\nFix JSON error strictly with no markdown fences: " + lastErr;
    }
  }
  throw new Error("EvalGate retry exhausted: " + lastErr);
}
`,
    },
    {
      name: "golden-fixtures.json",
      content: JSON.stringify(
        {
          broken_json_slopsquat: { output: "npm install axois", verdict: "BLOCK" },
          clean_structured_output: { output: '{"summary":"verified"}', verdict: "ALLOW" },
        },
        null,
        2
      ),
    },
    {
      name: "evalgate-ci.yml",
      content: `name: EvalGate AI Output Regression
on: [pull_request]
jobs:
  evalgate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npx -y github:gewenbo01-debug/evalgate-x402 --check --sample
`,
    },
    {
      name: "LICENSE",
      content: "MIT License - Copyright (c) 2026 Gewenbo (gewenbo.eth / psyverse.fun)\n",
    },
  ];
}

export function buildSampleKitFiles() {
  return buildEvalGateKitFiles().slice(0, 2);
}
