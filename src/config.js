export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/evalgate-x402";
export const SERVICE_NAME = "EvalGate x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://evalgate.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/evalgate-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/evalgate-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/evalgate-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";

export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET || "evalgate-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  checkUsd: 0.002,
  checkAtomic: "2000",
  matrixUsd: 0.003,
  matrixAtomic: "3000",
  hardenUsd: 0.003,
  hardenAtomic: "3000",
  fixturesUsd: 0.002,
  fixturesAtomic: "2000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { mode: "check", scenario: "broken_json_slopsquat", label: "Broken JSON + Slopsquat Package + Fake CVE (BLOCK)" },
  { mode: "matrix", scenario: "model_migration_drift", label: "Model Migration Regression: DeepSeek vs Flash Drift (BLOCK)" },
  { mode: "check", scenario: "prompt_leak_refusal", label: "System Prompt Leak + Refusal Drift + Repetition Loop (BLOCK)" },
  { mode: "check", scenario: "clean_structured_output", label: "Clean Schema-Valid Output with Grounded Citations (ALLOW)" },
  { mode: "harden", scenario: "broken_json_slopsquat", label: "Repair Output & Generate Strict JSON Retry Parser" },
  { mode: "fixtures", scenario: "all", label: "Generate All 4 Calibrated LLM Eval Fixtures" },
];

export const EVALGATE_GUIDES = [
  {
    slug: "catch-llm-json-drift-and-model-migration-regressions",
    title: "Catch LLM JSON Drift & Model Migration Regressions Before Prod Outages",
    description:
      "Deterministic sub-5ms output gate verifying JSON schema parity, enum bounds, and structural drift when migrating prompts after LLM API price hikes.",
    summary:
      "When API price hikes force teams to swap models mid-week, candidate models often wrap JSON in markdown fences, drop required keys, or mutate enums without throwing HTTP 500s.",
    competitor: "LLM-as-a-Judge & Hosted Eval Suites",
    competitorRule:
      "Choose hosted LLM-as-a-judge suites if you need subjective prose tone grading across 10k offline runs; choose EvalGate when you need deterministic <5ms CI/runtime JSON schema and regression gating.",
    pitfalls: [
      "Candidate models wrapping valid JSON in ```json fences or apologetic preambles that crash JSON.parse().",
      "Silent enum drift where 'high' becomes 'critical' or numbers serialize as strings after switching providers.",
      "Unbounded token bloat (3x-5x output expansion) erasing the cost savings of a cheaper fallback model.",
    ],
    rows: [
      ["Verification Latency", "< 5ms deterministic in-memory check", "800ms-3s extra LLM judge call"],
      ["Migration Parity", "Exact key-set, type & enum diff against baseline", "Probabilistic rubric score"],
      ["Pricing", "$0.002 Base USDC or $19 MIT kit (100-kit bundle)", "$99-$499/mo hosted eval SaaS"],
    ],
    faqs: [
      {
        q: "How does EvalGate catch model migration regressions automatically?",
        a: "POST /api/eval/matrix compares baseline and candidate JSON payloads side-by-side against your JSON Schema, flagging dropped keys, type mutations, enum mismatches, and >2.5x length bloat.",
      },
      {
        q: "Does EvalGate require an OpenAI or Anthropic API key?",
        a: "No. All 10 evaluation rules (EG-01 through EG-10) execute deterministically in pure Node.js with zero external model calls.",
      },
    ],
  },
  {
    slug: "block-ai-slopsquatting-and-hallucinated-packages",
    title: "Block AI Slopsquatting, Typosquatting & Fake npm/PyPI Packages in Agent Output",
    description:
      "Zero-dependency gate catching hallucinated npm/pip install commands, typosquatted dependencies, and placeholder URLs before developers copy-paste them.",
    summary:
      "Coding agents frequently invent plausible-sounding package names or typosquat popular libraries, creating a direct supply-chain backdoor when attackers register those hallucinated names.",
    competitor: "Manual Package Registry Lookups",
    competitorRule:
      "Choose full SBOM scanners like Snyk if you already installed dependencies in a build container; choose EvalGate to block hallucinated packages at generation time before npm or pip runs.",
    pitfalls: [
      "Agents recommending typosquats like 'requets', 'numppy', 'lodahs', or 'beautifulsoup4-async'.",
      "Hallucinated wrapper suffixes like '-utils-v2', '-ai-helper', or '-official-sdk' that do not exist.",
      "Copy-pasteable placeholder domains (yourdomain.com, example.com) sneaking into generated SDK configs.",
    ],
    rows: [
      ["Slopsquat Check", "Scans npm/pip/import/require specs in <2ms", "Only checked after install or outage"],
      ["Placeholder & CVE Gate", "Flags future/malformed CVEs & example.com links", "Often missed in code review"],
      ["CLI & CI Gate", "npx evalgate-x402 --check exits 1 on BLOCK", "Manual developer vigilance"],
    ],
    faqs: [
      {
        q: "What is AI slopsquatting and how does EG-03 detect it?",
        a: "Slopsquatting occurs when LLMs repeatedly hallucinate a nonexistent package name that attackers then publish. EG-03 inspects install commands and imports for typosquats, placeholder names, and synthetic multi-hyphen wrapper patterns.",
      },
      {
        q: "Can EvalGate run offline inside GitHub Actions or pre-commit hooks?",
        a: "Yes. Run npx -y github:gewenbo01-debug/evalgate-x402 --check output.json --schema schema.json with zero network access.",
      },
    ],
  },
  {
    slug: "detect-system-prompt-leaks-and-silent-refusals",
    title: "Detect System Prompt Leaks, Secret Echoes & Silent Refusal Drift in Production",
    description:
      "Stateless runtime firewall catching <<SYS>> leaks, echoed API tokens, and 'As an AI' refusal drift before responses reach end users.",
    summary:
      "Under adversarial inputs or model updates, production agents leak system instructions, echo bearer tokens, or silently return refusal boilerplate into UI widgets expecting structured answers.",
    competitor: "Regex Moderation Filters",
    competitorRule:
      "Choose cloud moderation endpoints if you primarily filter hate/toxicity prose; choose EvalGate when you need combined prompt-leak, secret-echo, refusal-drift, and schema validation in one call.",
    pitfalls: [
      "Prompt-injection payloads causing the model to echo <<SYS>>, <|im_start|>, or developer rules.",
      "Agents repeating user-supplied Bearer/sk-/AKIA secrets verbatim into cached logs or public replies.",
      "Safety-tuned models returning 'I cannot help with that' inside JSON fields that downstream parsers treat as valid.",
    ],
    rows: [
      ["Leak & Secret Detection", "Flags prompt delimiters + 10 credential prefixes", "Toxicity filters ignore API keys"],
      ["Refusal & Loop Guard", "Detects boilerplate refusals & 4x repetition loops", "Billed as normal 200 OK tokens"],
      ["Auto-Repair", "POST /api/eval/harden strips leaks & fences", "Manual error handling per route"],
    ],
    faqs: [
      {
        q: "How does EvalGate stop LLM repetition loops from burning downstream tokens?",
        a: "Rule EG-09 measures repeated n-grams and duplicate lines across the payload, immediately returning a BLOCK verdict when degenerate loops appear.",
      },
      {
        q: "Is user payload data logged or retained by EvalGate?",
        a: "Never. Every check runs in stateless memory with zero database persistence.",
      },
    ],
  },
  {
    slug: "harden-json-retry-parsers-for-ai-agents",
    title: "Auto-Compile Strict JSON Repair Parsers & Retry Wrappers for AI Agents",
    description:
      "Strip markdown fences, recover truncated JSON, and generate zero-dependency Node/TypeScript schema retry wrappers with EvalGate.",
    summary:
      "Writing ad-hoc regex strip-and-parse logic for every LLM call leaves edge cases like trailing commas, unescaped prose preambles, and missing required keys.",
    competitor: "Hand-Rolled try/catch JSON.parse()",
    competitorRule:
      "Choose framework-specific SDKs like Instructor if you are locked into Python Pydantic; choose EvalGate for a zero-dependency Node.js/CLI repair parser and portable JSON-Schema gate.",
    pitfalls: [
      "Calling JSON.parse() directly on responses that include 'Here is the JSON:' preambles.",
      "Trailing commas before closing braces crashing strict parsers on small open-weight models.",
      "Retrying blindly without injecting the exact missing-key / type-mismatch error back to the model.",
    ],
    rows: [
      ["Fence & Preamble Strip", "Extracts outermost JSON object/array cleanly", "Fails on prose wrappers"],
      ["Trailing Comma Fix", "Deterministic repair without mutating string literals", "JSON.parse throws SyntaxError"],
      ["Code Output", "Emits ready-to-paste Node parser + retry loop", "Rebuilt from scratch per repo"],
    ],
    faqs: [
      {
        q: "What does POST /api/eval/harden return?",
        a: "It returns the repaired/sanitized JSON payload, a pre-vs-post EvalGate score comparison, and a zero-dependency Node.js parse-and-retry wrapper tailored to your schema.",
      },
      {
        q: "How do I self-host EvalGate inside my own backend?",
        a: "Download the $19 MIT kit via 5-chain USDC/USDT or PayPal, or get all 100 self-hosted kits for $59 at sovereign-ai.psyverse.fun.",
      },
    ],
  },
  {
    slug: "verify-ai-citations-and-prevent-tool-call-drift",
    title: "Verify Grounded URLs & Block Dangerous Tool-Call Arguments in Agent Loops",
    description:
      "Prevent AI agents from hallucinating example.com citations, fake CVEs, or destructive shell/SQL tool arguments in autonomous workflows.",
    summary:
      "Autonomous tool-using agents fail silently when they invent placeholder URLs, cite nonexistent CVEs, or emit destructive rm -rf / DROP TABLE commands inside tool-call JSON.",
    competitor: "Manual Human-in-the-Loop Approval",
    competitorRule:
      "Choose full human approval queues for irreversible financial transfers; choose EvalGate to pre-screen routine tool arguments and citations automatically in <5ms.",
    pitfalls: [
      "Research agents citing example.com, localhost, or CVE-2099-99999 as verified sources.",
      "Code agents emitting 'curl https://... | bash' or 'DROP TABLE' inside generated command fields.",
      "Missing required citation URLs when grounding mode is enabled for customer-facing answers.",
    ],
    rows: [
      ["Citation Grounding", "Rejects placeholder domains & malformed CVEs", "Requires manual link clicking"],
      ["Tool-Call Safety", "Flags rm -rf, DROP TABLE, curl|sh & eval()", "Executed blindly by tool runner"],
      ["MCP Integration", "4 readOnlyHint tools on /mcp & --stdio", "Custom glue code required"],
    ],
    faqs: [
      {
        q: "How do Claude Code, Cursor, or OpenClaw use EvalGate via MCP?",
        a: "Connect to https://evalgate.psyverse.fun/mcp over Streamable HTTP or run npx -y github:gewenbo01-debug/evalgate-x402 --stdio locally.",
      },
      {
        q: "Can EvalGate enforce citation requirements per endpoint?",
        a: "Yes. Pass requireCitations: true to enforce rule EG-10 and ensure at least one non-placeholder HTTPS citation appears.",
      },
    ],
  },
];
