# Trail of Bits candidate review

Repository `trailofbits/skills`; source branch `main`; analyzed commit `149d7b21f4067765b82e67029730b42d228ef4b4` (2026-12-06). Root CC BY-SA 4.0; signals are independently drafted. 99 SKILL.md inventoried and screened; 14 candidate-producing source skills received detailed extraction review with 10 directly relevant reference files. Editorial status: **source-level integration review complete**; canonical PostgreSQL dedup and import remain delegated.

## Candidate-to-original-skill evidence

| Candidate | Cited upstream SKILL.md | Decision |
| --- | --- | --- |
| `privileged-ai-agent-reviews-untrusted-pr-head` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `untrusted-issue-content-controls-privileged-ai-task` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | DUPLICATE — removed and merged into `agent-executes-instructions-from-untrusted-observations` |
| `ai-output-passed-to-shell-evaluation` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `wildcard-ai-action-actor-authorization` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `token-verifier-trusts-attacker-selected-algorithm` | `plugins/sharp-edges/skills/sharp-edges/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `security-config-invalid-value-disables-protection` | `plugins/sharp-edges/skills/sharp-edges/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `cryptographic-timing-depends-on-secret` | `plugins/constant-time-analysis/skills/constant-time-analysis/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `compiler-removes-sensitive-memory-wipe` | `plugins/zeroize-audit/skills/zeroize-audit/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `secret-copies-bypass-zeroization-lifecycle` | `plugins/zeroize-audit/skills/zeroize-audit/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `dependency-install-hooks-run-with-excess-build-privilege` | `plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `security-fix-tested-only-against-original-payload` | `plugins/post-patch-validation/skills/post-patch-validation/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `algorand-logic-signature-allows-unexpected-rekey` | `plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `algorand-payment-unchecked-close-remainder` | `plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `solana-cpi-target-is-not-authenticated` | `plugins/building-secure-contracts/skills/solana-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `solana-role-pda-accepts-unverified-bump` | `plugins/building-secure-contracts/skills/solana-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `starknet-l1-handler-does-not-validate-origin` | `plugins/building-secure-contracts/skills/cairo-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `cosmos-consensus-logic-has-nondeterministic-iteration` | `plugins/building-secure-contracts/skills/cosmos-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `substrate-variable-work-is-undercharged` | `plugins/building-secure-contracts/skills/substrate-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `ton-jetton-notification-accepts-fake-wallet` | `plugins/building-secure-contracts/skills/ton-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `ton-forwarded-value-not-covered-by-message` | `plugins/building-secure-contracts/skills/ton-vulnerability-scanner/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `fee-charging-token-credited-at-nominal-amount` | `plugins/building-secure-contracts/skills/token-integration-analyzer/SKILL.md` | Unique within 134 integration candidates; pending live database matching |
| `fuzz-harness-does-not-reach-deeper-parser` | `plugins/testing-handbook-skills/skills/harness-writing/SKILL.md` | Unique within 134 integration candidates; pending live database matching |

## Independence and overlap notes

The CI agent findings describe four different mechanisms: privileged fork checkout, untrusted prompt ingestion, execution of model output, and public actor authorization. Each requires different detection and remediation; an open actor allowlist alone does not prove prompt injection. Crypto timing differs from compiler-removed zeroization and uncleared copies. Algorand rekeying differs from account closure; Solana CPI identity differs from PDA role authentication; TON forged token notifications differ from excess outgoing TON amounts. General recommendations from screened source workflow skills (for example tool invocation, CVSS scoring, YARA authoring and audit report layout) are not separately published as defects. Dimensional-analysis and specification-compliance issues were screened but intentionally left for targeted editorial work rather than asserted to be security vulnerabilities here.

## Candidate self-review

Each record contains the scope, observable mechanism, conditional causal impact, inspection steps and disconfirming evidence, scoped remediation with a verification strategy, and legitimate exceptions. All mandatory facets are present; empty facet arrays avoid invented technology restrictions. The source document is cited for provenance, but the candidate is self-contained and cites no other candidate or mutable signal code. Existing ~780 signals and other source PRs were not read; the integration reviewer owns that semantic comparison.

## Validation and open issues

Authoring-time checks passed for unique candidate slugs, direct pinned SKILL.md URLs with unique publication slugs, required fields, valid category/area selections, and publication reference resolution. `npm run catalog:check-types` and runtime schema validation were **not run** because this connected GitHub workflow lacks a full repository checkout and installed dependencies. Full build/format and TypeScript checks remain required before merge. Every SKILL.md was screened at the pinned commit, but supporting non-SKILL resources outside selected candidate areas were not exhaustively analyzed; do not claim every possible candidate has been found. Licensing should be reviewed if any proposed independent interpretation is later adapted into source-derived text.

## Completed integration-level deduplication

The 22 original proposals were compared against all 134 existing candidate files. One exact-mechanism overlap was removed: `untrusted-issue-content-controls-privileged-ai-task` is a specialized instance of agent obeying commands embedded in untrusted observations, already addressed by `agent-executes-instructions-from-untrusted-observations` in Addy Osmani. Transfer the pinned source publication `trail-of-bits-skill-agentic` to that canonical, preserve its membership in the proposed Trail of Bits company set, and **do not** stage another signal insertion. The remaining **21** are distinct investigations on their applicable code and runtime surfaces; this does not establish novelty against live PostgreSQL.

Similar but nonidentical findings kept separate: privileged untrusted fork checkout versus untrusted prompts; wildcard actor admission versus unsafe model-instruction trust; model-generated shell command evaluation versus general prompt injection. Zeroization compiler optimization versus secondary buffer copies; Solana CPI target identity versus PDA role constraints; Algorand rekeying versus CloseRemainderTo. The reviewer inspected all 14 directly cited pinned SKILL.md originals, verified the 99-entry skill inventory in the source tree, and confirmed root CC BY-SA 4.0 license. Actual TS/Zod validation unavailable through GitHub-only tooling. Company source attribution does not imply endorsement. Source set proposal is not registered and no DB was accessed.
