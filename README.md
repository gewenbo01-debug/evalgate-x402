# EvalGate x402 — Deterministic AI Output, Slopsquatting & Model-Migration Gate

[![Glama MCP](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/evalgate-x402/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/evalgate-x402)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-evalgate-x402-1d21d842/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-evalgate-x402-1d21d842)


Catch broken JSON, schema mutations, slopsquatted npm/pip packages, fake CVEs, prompt leaks, and cross-model migration regressions in `< 5ms` with zero API keys and zero payload retention.

## Links
- **Live App:** [evalgate.psyverse.fun](https://evalgate.psyverse.fun)
- **Remote MCP:** `https://evalgate.psyverse.fun/mcp`
- **All 100 Self-Hosted Kits ($59 Bundle):** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)
- **Direct Settlement:** [psyverse.fun/payment](https://psyverse.fun/payment) (`gewenbo.eth`)

## Paid x402 Endpoints (Base USDC `eip155:8453`)
- `POST /api/eval/check` (`$0.002`) — JSON Schema, slopsquatting, CVE/URL & prompt-leak audit
- `POST /api/eval/matrix` (`$0.003`) — Baseline vs candidate model migration diff
- `POST /api/eval/harden` (`$0.003`) — Auto-repair JSON & compile Node retry parser
- `GET /api/eval/fixtures` (`$0.002`) — 4 calibrated LLM regression chaos fixtures

## Local CLI & MCP (`stdio`)
```bash
npx -y github:gewenbo01-debug/evalgate-x402 --check --sample
npx -y github:gewenbo01-debug/evalgate-x402 --stdio
```
