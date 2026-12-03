# OWASP four-source coverage and code-signal audit — PR #43

## Scope and evidence policy

Reviewed the following **four source documents** for generalizable engineering cues that an agent can inspect in code, configuration, infrastructure manifests, contracts, or tests:

1. [OWASP Artificial Intelligence Security Verification Standard (AISVS) 1.0](https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs) — the stable `1.0/en` source, **C1–C12**, including [C8](https://github.com/OWASP/AISVS/blob/main/1.0/en/0x10-C08-Memory-Embeddings-and-Vector-Database.md), [C9](https://github.com/OWASP/AISVS/blob/main/1.0/en/0x10-C09-Orchestration-and-Agentic-Action.md) and [C10](https://github.com/OWASP/AISVS/blob/main/1.0/en/0x10-C10-MCP-Security.md). The 1.01 development version is **not** cited as stable.
2. [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/), ASI01–ASI10.
3. [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html), best practices 1–12.
4. [OWASP RAG Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html), sections 1–14.

**Admission rule:** A control or threat taxonomy item is _not_ itself an Iron Bro signal. Add one only when the repository could exhibit a suspicious, reviewable implementation decision with a distinct causal mechanism, diagnostic evidence, remedy and valid false-positive exclusions. Normative security controls are not unconditional requirements for every application or deployment.

## AISVS 1.0 — full chapter coverage

| Chapter                                                | Existing signal coverage / disposition                                               | Decision                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| C1 Training data integrity and traceability            | Domain-specific training provenance and poisoning; RAG ingestion analogue **AI-029** | Do not create a general training-process signal without concrete code-level scope        |
| C2 Input validation / instruction hierarchy            | **SE-005**, **AI-014**, **CX-002**                                                   | Enrich canonical trust-boundary signals; don't require one vendor classifier universally |
| C3 Model lifecycle and change control                  | **AI-012**, **AI-006**                                                               | Enrich                                                                                   |
| C4 AI infrastructure isolation / artifact loading      | **AI-016**, **SE-003**, general dependency and security signals                      | Enrich; hardware-specific attestation only where relevant                                |
| C5 Identity and AI data authorization                  | **SE-014**, **MC-004**, **AI-011**, **AI-028**                                       | Enrich plus distinct MCP audience-boundary signal                                        |
| C6 AI supply chain                                     | **AI-012**, **AI-027**, **AI-029**, baseline dependency signals                      | Enrich plus dynamic MCP definition and trusted-ingestion boundaries                      |
| C7 Output safety, schema, citation integrity           | **AI-014**, **AI-017**, **AI-022**                                                   | Enrich; don't declare every model response unsafe                                        |
| C8 Vector and memory security                          | **AI-011**, **AI-020**, **AI-021**, **SE-014**, **AI-029**                           | Enrich; preserve source trust / authorization / revocation distinctions                  |
| C9 Agent orchestration and high-impact action security | **AI-002**, **AI-004**, **AI-005**, **AI-013**, **AI-015**, **MC-004**               | Enrich                                                                                   |
| C10 MCP integrity, identity, transport, schema         | **MC-004**, **SE-005**, **AI-027**, **AI-028**, **AI-014**                           | Enrich plus two narrow MCP issues                                                        |
| C11 Adversarial robustness                             | **SE-005**, **AI-006**, **AI-012**                                                   | Enrich, no generic 'model may be attacked' candidate                                     |
| C12 Telemetry, drift and logging                       | **AI-013**, **AI-006**, **AI-015**, **AI-012**                                       | Enrich; honor privacy constraints on raw prompt logs                                     |

## OWASP Agentic Top 10 (2026) — risk coverage

| Risk                                       | Canonical review leads                     |
| ------------------------------------------ | ------------------------------------------ |
| ASI01 Goal Hijack                          | SE-005, AI-004                             |
| ASI02 Tool Misuse and Exploitation         | MC-004, AI-004, AI-014, AI-002             |
| ASI03 Identity and Privilege Abuse         | MC-004, AI-005, AI-028                     |
| ASI04 Agentic Supply Chain Vulnerabilities | AI-027, AI-029, AI-012                     |
| ASI05 Unexpected Code Execution            | AI-016, SE-003                             |
| ASI06 Memory & Context Poisoning           | AI-020, SE-005                             |
| ASI07 Insecure Inter-Agent Communication   | AI-005, MC-004                             |
| ASI08 Cascading Failures                   | AI-002, AI-013, AI-015, AI-020             |
| ASI09 Human-Agent Trust Exploitation       | AI-004 (risk-appropriate approval), AI-022 |
| ASI10 Rogue Agents                         | MC-004, AI-002, AI-005, AI-013             |

The Top 10 is a taxonomy of **risks**, not ten mandatory new code signals. A scenario that lacks a distinct code cause enriches existing coverage instead.

## MCP Security Cheat Sheet — all 12 best-practice areas

| Area                                           | Covered by                                                   |
| ---------------------------------------------- | ------------------------------------------------------------ |
| 1. Least privilege                             | MC-004                                                       |
| 2. Tool description and schema integrity       | AI-027, AI-007, SE-005                                       |
| 3. Sandbox and isolate servers                 | AI-016, MC-004                                               |
| 4. Approval for sensitive actions              | AI-004                                                       |
| 5. Inputs and outputs validation               | AI-014, SE-005                                               |
| 6. Authentication, authorization and transport | AI-028, MC-004, SE-014                                       |
| 7. Optional message-level integrity            | AI-005 where needed; **not** a universal MCP signing mandate |
| 8. Multi-server isolation and cross-origin     | MC-004, SE-005                                               |
| 9. Supply chain                                | AI-027 and baseline dependency signals                       |
| 10. Monitoring, logging and auditing           | AI-013                                                       |
| 11. Consent and installation                   | AI-027                                                       |
| 12. Prompt injection via tool return values    | SE-005                                                       |

## RAG Security Cheat Sheet — all 14 sections

| Section                                         | Covered by                                                                |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| 1. Document poisoning                           | AI-029, SE-005                                                            |
| 2. Embedding manipulation and privacy           | AI-011, AI-025, SE-014; advanced adversarial validation is risk-dependent |
| 3. Context-window attacks                       | CX-002, SE-005                                                            |
| 4. Access control inheritance and data deletion | SE-014, AI-011, AI-021                                                    |
| 5. Source attribution and provenance            | AI-022, AI-029                                                            |
| 6. Chunk isolation                              | SE-014, AI-011                                                            |
| 7. Index integrity                              | AI-029, MC-004                                                            |
| 8. Query injection via retrieval                | SE-014 and existing generic rate-limiting signals                         |
| 9. Output validation                            | AI-014, AI-022                                                            |
| 10. Tool invocation / agent safety              | SE-005, AI-004                                                            |
| 11. Caching risks                               | AI-011, AI-021                                                            |
| 12. Monitoring / response                       | AI-013                                                                    |
| 13. Ingestion supply chain                      | AI-029, MC-004                                                            |
| 14. Fail-closed design                          | AI-023 with task-specific freshness and risk requirements                 |

## Decisions, false-positive checks and finish line

**New reviewable mechanisms (3):** AI-027 (MCP tool definition changed after consent), AI-028 (inbound MCP token pass-through across audience boundary), AI-029 (trusted RAG corpus ingestion without approved source provenance/integrity). Each requires code-level evidence and source-specific exceptions.

**Enrichment rather than duplication:** See source links added to existing MC-004, SE-005, SE-014 and AI-002/004/005/006/011/012/013/014/016/020/021/022/023 and related baseline records.

**Rejected as unconditional signals:** 'Every model must have a classifier'; 'every response must have a citation'; 'all RAG data must have signed manifests'; 'every MCP tool operation requires a human approval popup'; 'every request requires per-message signing'; 'always fail closed for optional retrieval'; 'all vector stores need differential privacy'; 'the model hallucinated once'; 'all model deployment controls apply to every prototype'. These either lack a universal code-level cause, contradict the use-case boundaries or duplicate catalog mechanisms.

**Publisher attribution:** OWASP Foundation is a nonprofit standards organization, **not an AI provider company**. Signal records identify it as the publisher. Chapter-specific and cheat-sheet URLs are recorded as `supportingPublications`, not as evidence of incidents in any vendor's product.

**Review limitations:** This matrix is a _code-review signal coverage audit_, **not** an AISVS compliance assessment of Iron Bro or any application. Full security control verification, implementation testing, threat modeling and product-specific audit remain separate tasks.
