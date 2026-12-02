# AntiPatterns (1998) — Iron Bro chapter-by-chapter source audit

## Bibliography and scope

- **Book:** William J. Brown, Raphael C. Malveau, Hays W. McCormick III, Thomas J. Mowbray, *AntiPatterns: Refactoring Software, Architectures, and Projects in Crisis* (John Wiley & Sons, 1998), ISBN 0-471-19713-0 / 978-0-471-19713-3.
- **Publisher reference:** https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
- **Primary source:** user-provided 157-page PDF, with 7 numbered chapters and 4 appendices; printed page references should be used for attribution.
- **Review base:** `master` of `KiT-Maverik/iron-bro`, checked against the knowledge contract and relevant actively developed signals. This source book is not committed.
- **Decision rule:** repository-observable cause, material effect, contextual exception and workable remediation are needed; book terminology is not a new signal ID by itself.

## Full table of contents and coverage

| Part / chapter | Exact heading in supplied book | Batch | Status |
| --- | --- | --- | --- |
| Foreword and Executive Summary | Front matter | 1 | Read for scope and definitions |
| Part I, 1 | Introduction to Patterns and AntiPatterns | 1 | Analyzed — framing and contextual detection; no stand-alone signal |
| Part I, 2 | AntiPatterns Reference Model | 1 | Analyzed — forces, symptoms, architecture scale and dependency risks; mapped to Ch. 5 findings |
| Part I, 3 | Templates for Patterns and AntiPatterns | 1 | Analyzed — diagnostic structure, known exceptions, refactored solutions; no stand-alone signal |
| Part I, 4 | Advice for Using AntiPatterns | 1 | Analyzed — avoid blame, unfounded mechanical fixes and mass refactoring; no stand-alone signal |
| Part II, 5 | Software Development AntiPatterns | 1 | Analyzed — 14 full/mini patterns, attribution and deduplication decisions below |
| Part II, 6 | Software Architecture AntiPatterns | 2 | Not started |
| Part II, 7 | Software Project Management AntiPatterns | 2 | Not started |
| Part III, Appendix A | AntiPatterns Synopsis | 2 | Not started |
| Part III, Appendix B | AntiPatterns Terminology | 2 | Not started |
| Part III, Appendix C | Acronyms Used in AntiPatterns | 2 | Not started |
| Part III, Appendix D | Bibliography | 2 | Not started |

## Batch 1 — Chapters 1–5

### Chapters 1–4

These chapters establish the distinction between a harmful solution *in a particular context* and a valid engineering pattern. The reference model distinguishes development, architectural and management viewpoints and says diagnostic descriptions should include symptoms, consequences, causes, known exceptions and a refactoring path. The seven alleged root-cause labels in Chapter 2 describe motivations, not independently detectable repository defects. Chapter 4 explicitly warns against blanket correction of all identified antipatterns; context and incremental change matter. No generic 'failure to follow antipatterns' record is justified.

### Chapter 5 — pattern disposition register

| Book entry | Tentative/confirmed existing mapping or decision | Rationale |
| --- | --- | --- |
| The Blob (printed pp. 42–48) | AR-005; overlap with open Refactoring.Guru code smells PR #30 | Concentrated incohesive responsibilities require responsibility/evidence checks, not a fixed method-count threshold |
| Continuous Obsolescence (pp. 48–49) | DE-007, DE-009, DE-010 as context; no generic vendor-release signal | Product-release pace alone is outside repository control; inspect incompatible or unsupported actual dependency choices |
| Lava Flow (pp. 49–54) | AR-012, AR-019 | Legacy prototype fragments, dead code and incomplete cleanup; distinguish still-live dynamic paths |
| Ambiguous Viewpoint (p. 54) | Possible distinct documentation/model-contract problem; evaluate before creation | Business, interface and implementation models are not interchangeable |
| Functional Decomposition (pp. 54–57) | AR-005, AR-009 as potential overlaps; do not prohibit procedural/functional designs | The defect is unjustified process-as-class structure, not failure to maximize inheritance |
| Poltergeists (pp. 57–60) | AR-009 / AR-026; open PR #30 overlap to inspect | Stateless pass-through objects are suspect only when no ownership/boundary benefit exists |
| Boat Anchor (pp. 60–61) | DE-001, DE-006 | Unused or technically unsuitable dependencies; procurement decisions alone are outside code-review scope |
| Golden Hammer (pp. 61–64) | Candidate distinct tool/architecture-fit issue; evaluate | Default technology is not defective without mismatched constraints and feasible alternatives |
| Dead End (p. 64) | Candidate unsupported, privately modified dependency; evaluate | Vendor source customization creates an upstream/maintenance divergence distinct from simply abandoned upstream packages |
| Spaghetti Code (pp. 65–71) | AR-005 / AR-006 / open PR #30 | Verify flow and cohesion issues, not mere procedural syntax |
| Input Kludge (p. 72) | Candidate input-language parsing mismatch; evaluate API/security overlap | Demonstrate accepted-input grammar and real ambiguity before flagging simple string parsing |
| Walking through a Mine Field (pp. 73–74) | Reject as a stand-alone signal | Generic software bugs and historical numerical claims do not establish inspectable design cause |
| Cut-and-Paste Programming (pp. 74–77) | AR-008 / open PR #30 textual duplication signal | Identify genuinely coupled duplicated behavior and a suitable source-of-truth; no blanket DRY rule |
| Mushroom Management (pp. 77–78) | Reject as a direct signal; cross-check documentation/contracts in later chapters | Team communication policy is not reliably inferable from code alone |

**No chapter or named entry skipped.** Final disposition, changed file IDs, exact attribution and counts will be updated to reflect actual commits, not projected changes.

## Outstanding work

- [ ] Finish evidence-gated semantic comparison against the merged `master` catalog and material overlapping open content PRs.
- [ ] Implement and validate newly distinct records or in-place enrichments, with mandatory structured `supportingPublications` attribution.
- [ ] Update this register with the exact touched-file map, rejected/deferred candidates, and batch 1 quantitative outcome.
- [ ] Continue Chapter 6 and Chapter 7 as batch 2 when explicitly requested; appendices should be examined as source coverage rather than silently skipped.
- [ ] Final cross-catalog QA and executable workspace checks; retain draft and do not merge without user approval.
