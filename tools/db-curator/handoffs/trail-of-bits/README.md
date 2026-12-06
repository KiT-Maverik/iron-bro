# Trail of Bits — source-level deduplicated DB Curator handoff

This directory contains **57 provisional JSON operations** under `tools/db-curator/handoffs/trail-of-bits/pending/`, not the live ignored `tools/db-curator/pending/` queue. **No operation has been approved for copying, preview or apply against PostgreSQL.** The source PR merge is separate from all catalog writes.

## Grounded source review

- Official Trail of Bits source `trailofbits/skills` pinned to `149d7b21f4067765b82e67029730b42d228ef4b4`; upstream root CC BY-SA 4.0. Official source evidence: `https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/README.md`. Source originality/license restrictions: link to public SKILL.md, do not redistribute any third-party excerpt or company endorsement.
- Reviewed **all 22 source proposals** for normative Studio SR-001–SR-014 signal usability and compared with **all 134 source candidates** already integrated under PR #160. Directly reopened all **14** cited original SKILL.md documents at the pinned commit. Verified nontruncated source tree contains 2,419 entries and 99 SKILL.md; original extractor reported screening all 99 and 10 related reference files.
- **One confirmed duplicate was physically deleted:** `untrusted-issue-content-controls-privileged-ai-task` is the GitHub issue/comment-triggered instance of Addy Osmani `agent-executes-instructions-from-untrusted-observations`. The existing canonical source TS receives the additional publication `trail-of-bits-skill-agentic`; the new source's association JSON points to the same canonical slug. The original standalone candidate **does not** have `signals/insert` JSON. No source work is left for the local DB agent to deduplicate a second time.
- **21 source-unique candidates** remain; distinctions from similar existing mechanisms are recorded in `manifest.json`. They use canonical `recommendations` and self-contained investigation evidence/false-positive checks.
- **14 typed source publications** with direct pinned skill URLs and verified publisher. Every source concept retains a publication association: 21 new candidate links and one canonical existing source link.
- **Proposed `company-trail-of-bits` type `other` remains UNREGISTERED.** It is a source-specific company attribution proposal with 22 canonical candidate membership slugs recorded in `new skills/trail-of-bits/signal-set.ts` and `SOURCE-ATTRIBUTION.json`. No signal_sets/insert or signal_set_members/insert is staged without separate editorial owner approval. Source-company affiliation does not make its author a reporter.

## Operations (57 strict single-object JSON files)

- 21 `signals/insert` — **source-relative distinct only**, not guaranteed novel to PostgreSQL.
- 14 `publications/insert` — all direct GitHub SKILL.md pinned links.
- 22 `signal_publications/insert` — includes `agent-executes-instructions-from-untrusted-observations` ⇢ `trail-of-bits-skill-agentic`.
- Zero `signal_sets` and zero `signal_set_members` until the new set is registered with the owner's approval.

## Local DB Curator instructions

1. Use read-only `query_entities` to index live `signals__deduplication`; `get_entity` full records by actual UUID to compare mechanisms, detection and applicability. The 134 integrated editorial candidates must also be considered because not all are in PostgreSQL. **The known source-level duplicate is already removed**.
2. For each of 21 new candidates decide NEW / DUPLICATE / ENRICH / REJECT **versus live PostgreSQL**. When duplicate with DB, delete the proposed signal insert, remap the publication link and any later authorized set membership to the live canonical slug, preserving its existing content. For ENRICH, create narrowly scoped `signals/update/<existing-slug>.json` only after reading full live data.
3. Match all 14 publication URLs/identities against DB before staging; reuse already existing publication identities and reject duplicate insert/link pairs. The added Addy canonical relation may point at a source candidate not yet imported; plan its dependency accordingly.
4. Copy only reviewed, approved JSON to the actual ignored `tools/db-curator/pending/` on local operator's machine without clobbering other agents' work. Verify the target `recommendations` migration is deployed; run `list_pending_changes({tables:'all'})` and read-only `preview_changes({tables:'all'})` for the full dependent plan.
5. **Never call `apply_changes` without separate explicit owner authorization for the exact plan and target database.** CI, PR merge and source review do not authorize DB writes.

All 57 proposed objects satisfy schema-shaped static checks for required scalar fields, allowed categories, areas/facets, no legacy `remediation`, no DB-owned identity, valid publication slugs, slug-pair links and unique paths. TypeScript and Zod runtime tools were not executed in the GitHub-only workspace; do not mislabel this as a passed build.
