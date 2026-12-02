# AI engineering — provider-published engineering signals

These are **contextual engineering review leads**, not product-specific bug lists, unconditional rules or claims of production incidents. Validate the actual code, autonomy need, trust boundaries, tool effects and project trade-offs before opening a finding. All nine new candidates use canonical category `ai-engineering`, `source: ai`, `basis: literature-derived`, explicit `reporter: null`, and per-record supporting publications.

## Signal index

| Signal | Distinct failure mechanism |
| --- | --- |
| [AI-001](AI-001.md) | Autonomous Agent Loop Replaces a Deterministic Workflow |
| [AI-002](AI-002.md) | Agent Loop Has No Effective Stop or Recovery Boundary |
| [AI-003](AI-003.md) | Untrusted Agent Content Is Promoted to Control Instructions |
| [AI-004](AI-004.md) | High-Impact Agent Actions Are Not Reviewed Against Exact Arguments |
| [AI-005](AI-005.md) | Agent Handoff Output Bypasses Routing or Authorization Validation |
| [AI-006](AI-006.md) | Agent Evaluation Verifies Answers but Not Actions or Outcomes |
| [AI-007](AI-007.md) | Agent Tool Contract Does Not Explain or Distinguish Its Operations |
| [AI-008](AI-008.md) | Agent Conversation State Is Duplicated Across Continuation Mechanisms |
| [AI-009](AI-009.md) | Parallel Coding Agents Lack Ownership of Shared Changes |

## Provider research and coverage

| Provider publication | Covered by |
| --- | --- |
| [Anthropic — Building effective agents](https://www.anthropic.com/research/building-effective-agents) | AI-001, AI-002 |
| [OpenAI — Running agents](https://developers.openai.com/api/docs/guides/agents/running-agents) | AI-002, AI-008 |
| [OpenAI — Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals) | AI-003, AI-004, AI-005 |
| [OpenAI — Designing AI agents to resist prompt injection](https://openai.com/index/designing-agents-to-resist-prompt-injection/) | AI-003 |
| [Microsoft — Transparency Note for Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/agents/transparency-note) | AI-003, AI-004, AI-005 |
| [OpenAI — Evaluate agent workflows](https://developers.openai.com/api/docs/guides/agent-evals) | AI-006 |
| [Anthropic — Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) | AI-006 |
| [Google Cloud — A developer's guide to production-ready AI agents](https://cloud.google.com/blog/products/ai-machine-learning/a-devs-guide-to-production-ready-ai-agents) | AI-006 |
| [Anthropic — Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) | AI-007 |
| [Anthropic — Patterns and problems in multiagent systems](https://www.anthropic.com/research/multiagent-systems) | AI-009 |
| [Anthropic — Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) | AI-009 |

The same provider material **also enriches five existing records directly on this branch**, rather than creating copies: `MC-002` (excessively exposed tools), `MC-003` (redundant overlapping tool capabilities), `MC-004` (excess privileges), `CX-002` (unscoped excessive context), and `SK-013` (missing continuation handoff). The parallel-edit signal is about conflict-free integration, not a duplicate of session handoff. The evaluation signal is about actual agent action and environment outcomes, beyond general negative-path test coverage.

### Rejected as standalone signals

- “Every agent needs a multi-agent framework”: provider recommendations explicitly emphasize using the simplest architecture that meets evaluated needs.
- “Every tool needs more descriptions, more tokens or natural-language-only IDs”: agent tool formats are task dependent; evidence from tool calls is required.
- “Every write requires human approval”: risk-appropriate machine policy and previously scoped authorization can be sufficient.
- “Every agent trajectory must match one precise trace”: valid outcomes can be reached along several safe tool paths.

No new database, API, MCP or frontend contract is introduced by this content-only PR. The `ai-engineering` category already exists in `shared/db/src/constants/signal.constraints.ts`.

## Existing signal enrichment in this branch

| Existing signal | Provider material used for refinement |
| --- | --- |
| [MC-002](../mcp/MC-002.md) | [Anthropic — Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents); [Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) |
| [MC-003](../mcp/MC-003.md) | [Anthropic — Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents) |
| [MC-004](../mcp/MC-004.md) | [Microsoft — Secure autonomous agentic AI systems](https://learn.microsoft.com/en-us/security/zero-trust/sfi/secure-agentic-systems); [OpenAI — Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals) |
| [CX-002](../context/CX-002.md) | [Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents); [Google Cloud — A developer's guide to production-ready AI agents](https://cloud.google.com/blog/products/ai-machine-learning/a-devs-guide-to-production-ready-ai-agents) |
| [SK-013](../skills/SK-013.md) | [Anthropic — Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents); [OpenAI — Running agents](https://developers.openai.com/api/docs/guides/agents/running-agents) |

Provider publications are evidence for context-sensitive diagnosis; neither all tool count nor all context length nor all handoffs are automatic defects.
