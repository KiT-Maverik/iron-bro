# Trail of Bits candidate review

Repository `trailofbits/skills`; source branch `main`; analyzed commit `149d7b21f4067765b82e67029730b42d228ef4b4` (2026-12-06). Root CC BY-SA 4.0; signals are independently drafted. 99 SKILL.md inventoried and screened; 14 candidate-producing source skills received detailed extraction review with 10 directly relevant reference files. Editorial status: **pending**; no catalog dedup, import or reviewer acceptance.

## Candidate-to-original-skill evidence

| Candidate | Cited upstream SKILL.md | Decision |
| --- | --- | --- |
| `privileged-ai-agent-reviews-untrusted-pr-head` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `untrusted-issue-content-controls-privileged-ai-task` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `ai-output-passed-to-shell-evaluation` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `wildcard-ai-action-actor-authorization` | `plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `token-verifier-trusts-attacker-selected-algorithm` | `plugins/sharp-edges/skills/sharp-edges/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `security-config-invalid-value-disables-protection` | `plugins/sharp-edges/skills/sharp-edges/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `cryptographic-timing-depends-on-secret` | `plugins/constant-time-analysis/skills/constant-time-analysis/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `compiler-removes-sensitive-memory-wipe` | `plugins/zeroize-audit/skills/zeroize-audit/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `secret-copies-bypass-zeroization-lifecycle` | `plugins/zeroize-audit/skills/zeroize-audit/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `dependency-install-hooks-run-with-excess-build-privilege` | `plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `security-fix-tested-only-against-original-payload` | `plugins/post-patch-validation/skills/post-patch-validation/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `algorand-logic-signature-allows-unexpected-rekey` | `plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `algorand-payment-unchecked-close-remainder` | `plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `solana-cpi-target-is-not-authenticated` | `plugins/building-secure-contracts/skills/solana-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `solana-role-pda-accepts-unverified-bump` | `plugins/building-secure-contracts/skills/solana-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `starknet-l1-handler-does-not-validate-origin` | `plugins/building-secure-contracts/skills/cairo-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `cosmos-consensus-logic-has-nondeterministic-iteration` | `plugins/building-secure-contracts/skills/cosmos-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `substrate-variable-work-is-undercharged` | `plugins/building-secure-contracts/skills/substrate-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `ton-jetton-notification-accepts-fake-wallet` | `plugins/building-secure-contracts/skills/ton-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `ton-forwarded-value-not-covered-by-message` | `plugins/building-secure-contracts/skills/ton-vulnerability-scanner/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `fee-charging-token-credited-at-nominal-amount` | `plugins/building-secure-contracts/skills/token-integration-analyzer/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |
| `fuzz-harness-does-not-reach-deeper-parser` | `plugins/testing-handbook-skills/skills/harness-writing/SKILL.md` | Pending selective NEW/DUPLICATE/ENRICH/REJECT/HOLD review |

## Independence and overlap notes

The CI agent findings describe four different mechanisms: privileged fork checkout, untrusted prompt ingestion, execution of model output, and public actor authorization. Each requires different detection and remediation; an open actor allowlist alone does not prove prompt injection. Crypto timing differs from compiler-removed zeroization and uncleared copies. Algorand rekeying differs from account closure; Solana CPI identity differs from PDA role authentication; TON forged token notifications differ from excess outgoing TON amounts. General recommendations from screened source workflow skills (for example tool invocation, CVSS scoring, YARA authoring and audit report layout) are not separately published as defects. Dimensional-analysis and specification-compliance issues were screened but intentionally left for targeted editorial work rather than asserted to be security vulnerabilities here.

## Candidate self-review

Each record contains the scope, observable mechanism, conditional causal impact, inspection steps and disconfirming evidence, scoped remediation with a verification strategy, and legitimate exceptions. All mandatory facets are present; empty facet arrays avoid invented technology restrictions. The source document is cited for provenance, but the candidate is self-contained and cites no other candidate or mutable signal code. Existing ~780 signals and other source PRs were not read; the integration reviewer owns that semantic comparison.

## Validation and open issues

Authoring-time checks passed for unique candidate slugs, direct pinned SKILL.md URLs with unique publication slugs, required fields, valid category/area selections, and publication reference resolution. `npm run catalog:check-types` and runtime schema validation were **not run** because this connected GitHub workflow lacks a full repository checkout and installed dependencies. Full build/format and TypeScript checks remain required before merge. Every SKILL.md was screened at the pinned commit, but supporting non-SKILL resources outside selected candidate areas were not exhaustively analyzed; do not claim every possible candidate has been found. Licensing should be reviewed if any proposed independent interpretation is later adapted into source-derived text.
