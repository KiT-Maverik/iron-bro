# General/specialized signals and avoiding duplicate findings

**Status:** Agreed interpretation principle; matching algorithm undecided
**Scope:** Future Iron Bro site; captured idea, not approval to implement.

## Purpose

One mechanism may appear in several technical domains. The catalog intentionally keeps both general and stack-specific signals when they carry distinct diagnostic value, but a single defect should not be counted multiple times.

## Intended behavior

- Preserve AR-015 as an architecture-level independent-source-of-truth signal and TY-004 as its TypeScript/runtime-schema specialization.
- Keep TL-002 (fragile manual file enumeration) and TE-005 (demonstrated missed test discovery) because they test related but distinct conditions.
- Allow more than one signal to be relevant to a code location, but group duplicate reports about the same causal defect where justified.
- When presenting a narrow signal, explain how it differs from the broad mechanism without requiring a rigid taxonomy graph in source files.
- Do not mechanically merge IDs or count two matches as two confirmed defects without independent evidence.

## Acceptance criteria if approved

- The review result explains why separate findings represent distinct problems, or combines them into one root-cause finding.
- Technology facets narrow specialized rules while general rules remain available where applicable.
- The user still decides whether the cause is worth fixing; matching multiple signals cannot override that.

## Open decisions and cautions

- No automatic deduplication algorithm or relatedPatterns graph has been approved.
- How an API should expose editorial specialization/overlap links requires later design.

## Related ideas

- [04-independent-technology-filters.md](./04-independent-technology-filters.md)
- [19-contribution-triage-and-editorial-review.md](./19-contribution-triage-and-editorial-review.md)
- [22-user-owned-remediation-decisions.md](./22-user-owned-remediation-decisions.md)
