# AI engineering — provider-published engineering signals

These are **contextual, code-reviewable engineering leads**, not product-specific bug lists, unconditional rules or claims of production incidents. Each candidate must identify a repeatable source/configuration-level cause; runtime failures only corroborate it. Validate the actual code, autonomy need, trust boundaries, tool effects and project trade-offs before opening a finding. All twenty-eight new candidates use canonical category `ai-engineering`, `source: ai`, `basis: literature-derived`, explicit `reporter: null`, and per-record supporting publications.

## Signal index

| Signal              | Distinct failure mechanism                                                      |
| ------------------- | ------------------------------------------------------------------------------- |
| [AI-001](AI-001.md) | Autonomous Agent Loop Replaces a Deterministic Workflow                         |
| [AI-002](AI-002.md) | Agent Loop Has No Effective Stop or Recovery Boundary                           |
| [AI-004](AI-004.md) | High-Impact Agent Actions Are Not Reviewed Against Exact Arguments              |
| [AI-005](AI-005.md) | Agent Handoff Output Bypasses Routing or Authorization Validation               |
| [AI-006](AI-006.md) | Agent Evaluation Verifies Answers but Not Actions or Outcomes                   |
| [AI-007](AI-007.md) | Agent Tool Contract Does Not Explain or Distinguish Its Operations              |
| [AI-008](AI-008.md) | Agent Conversation Has Competing History Owners                                 |
| [AI-009](AI-009.md) | Parallel Coding-Agent Orchestrator Lacks Write Ownership and Integration Checks |
| [AI-010](AI-010.md) | Agent Mutation Retries Lack Stable Operation Identity                           |
| [AI-011](AI-011.md) | Agent Memory Crosses User or Tenant Boundaries                                  |
| [AI-012](AI-012.md) | Agent Behavior Configuration Bypasses Versioned Release Controls                |
| [AI-013](AI-013.md) | Agent Execution Paths Do Not Propagate a Correlation Identity                   |
| [AI-014](AI-014.md) | Model Output Is Trusted as a Domain Contract Without Validation                 |
| [AI-015](AI-015.md) | Agent Resource Limits Do Not Follow Tenant Work Downstream                      |
| [AI-016](AI-016.md) | Agent-Generated Code Executes Without an Appropriate Isolation Boundary         |
| [AI-017](AI-017.md) | Streaming Response Bypasses a Mandatory Pre-Release Guardrail                   |
| [AI-018](AI-018.md) | Agent Tool Executor Has No Explicit Dependency Contract                         |
| [AI-019](AI-019.md) | Agent Tool Orchestration Omits Reuse for Stable Repeated Reads                  |
| [AI-020](AI-020.md) | Agent Memory Writes Lack Provenance and Trust Classification                    |
| [AI-021](AI-021.md) | RAG Index Lifecycle Omits Source Revocation Propagation                         |
| [AI-022](AI-022.md) | RAG Answer Pipeline Lacks an Evidence-to-Claim Contract                         |
| [AI-023](AI-023.md) | Retrieval Errors Are Collapsed Into a Successful Fresh-Data Contract            |
| [AI-024](AI-024.md) | Long-Running Agent Work Relies on Ephemeral Runtime State                       |
| [AI-025](AI-025.md) | Retrieval Relevance Threshold Has No Valid Scoring Contract                     |
| [AI-026](AI-026.md) | Agent Evaluation Exposes Its Ground-Truth Oracle to the Agent                   |
| [AI-027](AI-027.md) | MCP Tool Definitions Change After Consent Without Trust Re-Evaluation           |
| [AI-028](AI-028.md) | MCP Resource Server Passes Inbound Access Tokens to Downstream APIs             |
| [AI-029](AI-029.md) | RAG Ingestion Pipeline Promotes Unverified Sources to Trusted Retrieval Data    |

## Provider research and coverage

| Provider publication                                                                                                                                                      | Covered by             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| [Anthropic — Building effective agents](https://www.anthropic.com/research/building-effective-agents)                                                                     | AI-001, AI-002         |
| [OpenAI — Running agents](https://developers.openai.com/api/docs/guides/agents/running-agents)                                                                            | AI-002, AI-008         |
| [OpenAI — Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)                                                         | SE-005, AI-004, AI-005 |
| [OpenAI — Designing AI agents to resist prompt injection](https://openai.com/index/designing-agents-to-resist-prompt-injection/)                                          | SE-005                 |
| [Microsoft — Transparency Note for Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/agents/transparency-note)                        | SE-005, AI-004, AI-005 |
| [OpenAI — Evaluate agent workflows](https://developers.openai.com/api/docs/guides/agent-evals)                                                                            | AI-006                 |
| [Anthropic — Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)                                                       | AI-006                 |
| [Google Cloud — A developer's guide to production-ready AI agents](https://cloud.google.com/blog/products/ai-machine-learning/a-devs-guide-to-production-ready-ai-agents) | AI-006                 |
| [Anthropic — Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents)                                                          | AI-007                 |
| [Anthropic — Patterns and problems in multiagent systems](https://www.anthropic.com/research/multiagent-systems)                                                          | AI-009                 |
| [Anthropic — Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)                                 | AI-009                 |

The same provider material **also enriches five existing records directly on this branch**, rather than creating copies: `MC-002` (excessively exposed tools), `MC-003` (redundant overlapping tool capabilities), `MC-004` (excess privileges), `CX-002` (unscoped excessive context), and `SK-013` (missing continuation handoff). The parallel-edit signal is about conflict-free integration, not a duplicate of session handoff. The evaluation signal is about actual agent action and environment outcomes, beyond general negative-path test coverage.

### Rejected as standalone signals

- “Every agent needs a multi-agent framework”: provider recommendations explicitly emphasize using the simplest architecture that meets evaluated needs.
- “Every tool needs more descriptions, more tokens or natural-language-only IDs”: agent tool formats are task dependent; evidence from tool calls is required.
- “Every write requires human approval”: risk-appropriate machine policy and previously scoped authorization can be sufficient.
- “Every agent trajectory must match one precise trace”: valid outcomes can be reached along several safe tool paths.

No new database, API, MCP or frontend contract is introduced by this content-only PR. The `ai-engineering` category already exists in `shared/db/src/constants/signal.constraints.ts`.

## Existing signal enrichment in this branch

| Existing signal                | Provider material used for refinement                                                                                                                                                                                                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [MC-002](../mcp/MC-002.md)     | [Anthropic — Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents); [Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)                                                          |
| [MC-003](../mcp/MC-003.md)     | [Anthropic — Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents)                                                                                                                                                                                                     |
| [MC-004](../mcp/MC-004.md)     | [Microsoft — Secure autonomous agentic AI systems](https://learn.microsoft.com/en-us/security/zero-trust/sfi/secure-agentic-systems); [OpenAI — Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)                                                              |
| [CX-002](../context/CX-002.md) | [Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents); [Google Cloud — A developer's guide to production-ready AI agents](https://cloud.google.com/blog/products/ai-machine-learning/a-devs-guide-to-production-ready-ai-agents) |
| [SK-013](../skills/SK-013.md)  | [Anthropic — Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents); [OpenAI — Running agents](https://developers.openai.com/api/docs/guides/agents/running-agents)                                                                            |

Provider publications are evidence for context-sensitive diagnosis; neither all tool count nor all context length nor all handoffs are automatic defects.

## Second research batch — provider architecture and operations

| Signal              | Company                                 | Review concern                                                   |
| ------------------- | --------------------------------------- | ---------------------------------------------------------------- |
| [AI-010](AI-010.md) | Amazon Web Services (AWS)               | Agent Mutation Retries Lack Stable Operation Identity            |
| [AI-011](AI-011.md) | Amazon Web Services (AWS)               | Agent Memory Crosses User or Tenant Boundaries                   |
| [AI-012](AI-012.md) | Amazon Web Services (AWS); Google Cloud | Agent Behavior Configuration Bypasses Versioned Release Controls |
| [AI-013](AI-013.md) | Amazon Web Services (AWS); Microsoft    | Agent Execution Paths Do Not Propagate a Correlation Identity    |
| [AI-014](AI-014.md) | OpenAI                                  | Model Output Is Trusted as a Domain Contract Without Validation  |
| [AI-015](AI-015.md) | Amazon Web Services (AWS)               | Agent Resource Limits Do Not Follow Tenant Work Downstream       |

### Publication mapping

| Publication                                                                                                                                                        | Signals                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| [AWS — Implement idempotent task execution patterns](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentrel06-bp04.html)                      | AI-010                 |
| [AWS — Implement memory isolation and integrity controls](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec01-bp01.html)                 | AI-011                 |
| [AWS — Implement agent behavior versioning and rollback capabilities](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentops02-bp03.html)     | AI-012                 |
| [AWS — Prompt and configuration lifecycle management](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentops02.html)                          | AI-012                 |
| [AWS — Agent observability and non-repudiation](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec05.html)                                | AI-013                 |
| [AWS — Agentic AI Lens design principles](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/design-principles.html)                               | AI-013                 |
| [AWS — Implement tenant-aware performance isolation and throttling](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentperf07-bp02.html)      | AI-015                 |
| [Microsoft — AI Agent Orchestration Patterns](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns)                           | AI-013, AI-001, AI-005 |
| [Google Cloud — Choose a design pattern for your agentic AI system](https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system/)           | AI-001                 |
| [OpenAI — Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)                                                      | AI-001, AI-006         |
| [OpenAI — Testing Agent Skills Systematically with Evals](https://developers.openai.com/blog/eval-skills)                                                          | AI-006                 |
| [Google Cloud — Migrate to the latest Gemini models](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/migrate)                                | AI-012                 |
| [AWS — Develop fallback behavior and error handling for tool invocations](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentops04-bp03.html) | AI-002                 |
| [AWS — Security design principles](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/security-design-principles.html)                             | AI-011, SE-005         |
| [AWS — Secure agent tool usage](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec02.html)                                                | AI-004                 |
| [Anthropic — How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)                                         | AI-009                 |
| [OpenAI — Structured model outputs](https://developers.openai.com/api/docs/guides/structured-outputs)                                                              | AI-014                 |

All new records explicitly identify publishing companies; no individual author employment is inferred from institutional documentation.

### Additional references for baseline signals

- [MC-004](../mcp/MC-004.md) — [AWS — Secure agent tool usage](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec02.html)
- [CX-002](../context/CX-002.md) — [AWS — Agent memory and state cost management](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentcost03.html)
- [SK-013](../skills/SK-013.md) — [AWS — Reliability design principles](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/reliability-design-principles.html)

## Third research batch — execution boundaries and tool contracts

| Signal              | Company                   | Concern                                                                 |
| ------------------- | ------------------------- | ----------------------------------------------------------------------- |
| [AI-016](AI-016.md) | Hugging Face              | Agent-Generated Code Executes Without an Appropriate Isolation Boundary |
| [AI-017](AI-017.md) | NVIDIA                    | Streaming Response Bypasses a Mandatory Pre-Release Guardrail           |
| [AI-018](AI-018.md) | Mistral AI                | Agent Tool Executor Has No Explicit Dependency Contract                 |
| [AI-019](AI-019.md) | Amazon Web Services (AWS) | Agent Tool Orchestration Omits Reuse for Stable Repeated Reads          |

### Source mapping

| Publication                                                                                                                                                                                 | New or enriched signals |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| [Hugging Face — Secure code execution](https://huggingface.co/docs/smolagents/main/tutorials/secure_code_execution)                                                                         | AI-016, SE-003          |
| [NVIDIA — Output Rail Streaming Configuration](https://docs.nvidia.com/nemo/guardrails/configure-guardrails/yaml-schema/streaming/output-rail-streaming)                                    | AI-017                  |
| [NVIDIA — AI Runtime Security FAQ](https://docs.nvidia.com/nemo/guardrails/resources/runtime-security-faq)                                                                                  | AI-017                  |
| [Mistral AI — Known limitations: function calling and JSON mode](https://docs.mistral.ai/resources/known-limitations)                                                                       | AI-018, AI-007, AI-014  |
| [Mistral AI — Function calling tool-call ID requirement](https://docs.mistral.ai/resources/release-notes/2024-05-23-mandatory-tool-call-id-in-function-calling)                             | AI-018                  |
| [Meta — Prompt Guard Model Card](https://github.com/meta-llama/PurpleLlama/blob/main/Prompt-Guard/MODEL_CARD.md)                                                                            | SE-005                  |
| [AWS — AGENTCOST04-BP01 Design cost effective tool selection to minimize unnecessary invocations](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentcost04-bp01.html) | AI-019                  |
| [AWS — Memory, context, and RAG optimization](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentperf03.html)                                                          | CX-002                  |
| [AWS — Agent cost governance and continuous optimization](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentcost07.html)                                              | AI-002                  |

Meta's classifier limitations corroborate existing prompt-injection signals; they do not justify a duplicate signal or universal classifier requirement. Mistral-specific API limitations are evidence for general contract handling, not a product bug list. Sources checked directly against official pages; this is a targeted batch, not a complete audit of every provider's documentation.

## Fourth research batch — durable memory and RAG evidence

| New signal          | Publishing companies                 | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AI-020](AI-020.md) | Amazon Web Services (AWS)            | [AWS Agentic AI Lens — AGENTSEC01-BP02 Validate and sanitize memory inputs](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec01-bp02.html); [AWS Agentic AI Lens — AGENTSEC01-BP03 Monitor for hallucination propagation](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec01-bp03.html)                                                                                                                                                                      |
| [AI-021](AI-021.md) | Amazon Web Services (AWS); Microsoft | [AWS Prescriptive Guidance — Data and retrieval](https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture-generative-ai/data-and-retrieval.html); [Microsoft Foundry — Retrieval augmented generation (RAG) and indexes](https://learn.microsoft.com/en-us/azure/foundry/concepts/retrieval-augmented-generation)                                                                                                                                                                 |
| [AI-022](AI-022.md) | Microsoft; Amazon Web Services (AWS) | [Microsoft Foundry — Retrieval augmented generation (RAG) and indexes](https://learn.microsoft.com/en-us/azure/foundry/concepts/retrieval-augmented-generation); [Microsoft Azure Architecture Center — Information-retrieval phase](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval); [AWS Agentic AI Lens — AGENTREL05-BP03 Ground agent cognition in real information](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentrel05-bp03.html) |
| [AI-023](AI-023.md) | Amazon Web Services (AWS); Microsoft | [AWS Agentic AI Lens — AGENTREL05-BP03 Ground agent cognition in real information](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentrel05-bp03.html); [Microsoft Foundry — Retrieval augmented generation (RAG) and indexes](https://learn.microsoft.com/en-us/azure/foundry/concepts/retrieval-augmented-generation)                                                                                                                                                                      |

### Deduplication decisions

- Retrieval-time authorization belongs primarily to existing `SE-014`; its provider evidence should enrich that signal, not introduce a second finding for the same unauthorized document read.
- Source deletion/revocation propagation is independently actionable only when derived artifacts remain accessible after permissions or content change (AI-021).
- Agent state poisoning (AI-020) concerns persisted false _facts_, whereas SE-005 concerns hostile content promoted into _instructions_ and AI-011 concerns tenant boundaries.
- Retrieval-grounding (AI-022) is not equivalent to tool-trajectory evaluation (AI-006); relevance and factual entailment are separately testable.
- Retrieval fallback (AI-023) is intentionally conditional on a task's real freshness contract; no blanket requirement to fail closed for every read.

## Fourth batch — enrichment of existing records

New provider references were added directly to [SE-014](../security/SE-014.md), [AI-001](AI-001.md), [SE-005](../security/SE-005.md), [AI-006](AI-006.md), [AI-007](AI-007.md), [AI-011](AI-011.md), [AI-013](AI-013.md), [AI-019](AI-019.md) and [CX-002](../context/CX-002.md). These include Microsoft Foundry RAG, Azure Architecture Center, Microsoft AI observability, AWS Agentic AI Lens and AWS AI security guidance.

**Mapping:** SE-014 is the canonical broad object-authorization signal for retrieval-time ACL failures, while AI-021 is limited to changes in source access that do not propagate to derived RAG artifacts. AI-020 concerns persistent factual contamination, AI-022 answer-to-evidence correctness, and AI-023 freshness misrepresentation after retrieval failure. No duplicate AI-024 was created for merely reading from a knowledge base without a model-based reasoner.

## Semantic consolidation during code-signal review

The original draft candidate `AI-003` was **not retained as a separate new signal**: it described the same untrusted-instruction control-boundary failure as the existing [SE-005](../security/SE-005.md). Its diagnostic content and supporting publications were transferred into SE-005 while preserving `SE-005` and its legacy ID. The resulting catalog should report only one finding for that failure mode. Numbering gaps among unmerged draft IDs are intentional; existing published IDs were not renumbered.

## Code-level editorial audit (PR #43)

A signal qualifies only when an agent can locate a suspicious implementation decision in code or repository-visible configuration, evaluate its causal risk and exceptions, and propose a structural remedy. The earlier code-signal audit retained 22 new AI signals, reframed 12 symptom-oriented descriptions, and consolidated the draft duplicate `AI-003` into canonical `SE-005`. The fifth research batch added three more candidates under the same code-evidence gate, bringing the count _at that stage_ to **25**, before the final three OWASP-backed candidates raised the current total to **28**. The `AI-003` gap remains deliberate; no previously published signal was renumbered. See [the authoring contract](../KNOWLEDGE-CONTRACT.md) and PR #43 for the per-signal review.

## Fifth research batch — durable execution, retrieval scoring and evaluation integrity

| New signal          | Company      | Source publications                                                                                                                                                                                                                                                                                                                                                    |
| ------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AI-024](AI-024.md) | Cloudflare   | [Cloudflare — Long-running agents](https://developers.cloudflare.com/agents/concepts/agentic-patterns/long-running-agents/); [Cloudflare — Lifecycle of a Durable Object](https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/); [Cloudflare — Agent harness architecture](https://developers.cloudflare.com/agents/concepts/harness/) |
| [AI-025](AI-025.md) | Cohere       | [Cohere — Best Practices for using Rerank](https://docs.cohere.com/v2/docs/reranking-best-practices); [Cohere — Rerank 5 release notes](https://docs.cohere.com/v2/changelog/rerank-v5)                                                                                                                                                                                |
| [AI-026](AI-026.md) | Google Cloud | [Google Cloud — Evaluate agent skills before they bloat your context window](https://cloud.google.com/blog/topics/developers-practitioners/evaluate-agent-skills-before-they-bloat-your-context-window)                                                                                                                                                                |

**Boundary decisions:** Cloudflare's hibernation documentation supports inspecting missing durable recovery state, not forbidding ordinary in-memory variables; Cohere explicitly distinguishes version-specific calibration, so a constant threshold is not automatically wrong; Google's benchmark study supports protecting held-out evaluation oracles, not a blanket ban on readable test fixtures. Each new record includes the code evidence to inspect, causal mechanism and valid exceptions. IBM and Databricks publications are treated as corroboration of existing observability/evaluation signals rather than new IDs.

### Publications reviewed without creating new IDs

- [IBM — Observability in the agentic era](https://www.ibm.com/think/insights/observability-in-the-agentic-era) → enriches [AI-013](AI-013.md) (cross-call trace propagation), not a separate generic observability signal.
- [Databricks — Evaluate and improve an agent](https://docs.databricks.com/aws/en/mlflow3/genai/eval-monitor/evaluate-app) → enriches [AI-006](AI-006.md) (agent outcome, judge and trace evaluation), not a standalone vendor-specific regression rule.
- [Google Cloud — From Vibe Checks to Continuous Evaluation](https://cloud.google.com/blog/topics/developers-practitioners/from-vibe-checks-to-continuous-evaluation-engineering-reliable-ai-agents) → enriches [AI-006](AI-006.md), [AI-012](AI-012.md) and [AI-013](AI-013.md); repeated instructions to run evals are not new mechanisms on their own.
- [Cloudflare — Agent harness architecture](https://developers.cloudflare.com/agents/concepts/harness/) → enriches [AI-008](AI-008.md) while [AI-024](AI-024.md) exclusively covers loss of durably promised work across runtime eviction.

The provider articles are evidence for inspectable decisions in code and configuration; vendor product capabilities, single model hallucinations and historical one-off incidents do not independently qualify as Iron Bro signals.

## Final OWASP standards sweep — four primary documents

The [four-source OWASP coverage matrix](OWASP-FOUR-SOURCE-AUDIT.md) maps AISVS 1.0 chapters C1–C12, the 2026 Agentic Top 10 (ASI01–ASI10), MCP Security Cheat Sheet best practices 1–12 and RAG Security Cheat Sheet sections 1–14 to canonical Iron Bro signals.

This final pass added [AI-027](AI-027.md), [AI-028](AI-028.md) and [AI-029](AI-029.md) only for **distinct, code-observable engineering decisions**. The [official MCP authorization specification (2025-11-25)](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization) additionally supports the cross-audience token-pass-through boundary in AI-028. The remaining security requirements corroborate existing signals or depend on a deployment-specific threat model, so no artificial catalog entries were manufactured.
