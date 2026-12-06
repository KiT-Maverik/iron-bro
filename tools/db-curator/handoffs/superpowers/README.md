# Superpowers — isolated DB Curator handoff

**38 tracked JSON drafts are provisional, not approved DB operations.** `tools/db-curator/handoffs/superpowers/pending/` is **not** the actual ignored local MCP queue `tools/db-curator/pending/`. This material is for a separate PostgreSQL curator. No file was copied to the live queue, no DB reads/writes or migrations were performed.

## Editorial source review

- Original `obra/superpowers` pinned immutable SHA `22f0b463e7a5e579904dd6211a520321035526f7`. Confirmed MIT license with 2025 Jesse Vincent copyright; no corporate association or Legends determination is claimed. 236 Git blobs, 15 SKILL.md entrypoints, 65 other skill directory files and 12 supporting documents inventoried by extractor. All **11 directly cited SKILL.md** independently opened at this exact SHA during integration review.
- **15 original candidate ideas** examined for one testable mechanism with independent applicability, detection, consequences, exceptions, and non-prescriptive recommendations; compared to **all 155 prior integration candidate slugs/mechanisms** (see complete index in `manifest.json`).
- **8 confirmed duplicates** were deleted as source `candidates/*.ts`, with publications transferred to **6 existing canonical signals**, not left as duplicate inserts. They include agent-skill execution testing (Anthropic), incomplete handoffs and session checkpoints (Matt Pocock), vague plan completion evidence (Matt Pocock), internal mocks and missing side effects (Matt Pocock), circular test oracle (Matt Pocock), and an unsafe filesystem target (Addy Osmani). See `manifest.json` for exact maps.
- **7 remaining new source candidate files** are independently investigable; they are not guaranteed new relative to the actual PostgreSQL catalog, which is outside this review's scope.
- All 11 distinct original source publications retained in `publications.ts`; the 20 **unique** slug-pair associations include 12 for the seven local signals and 8 for the six existing canonicals (repeated pairs from two original duplicates combined). No supporting publication is dropped.

## Unregistered Superpowers test-set proposal

`new skills/superpowers/signal-set.ts` and `SOURCE-ATTRIBUTION.json` propose **`superpowers-agent-engineering`**, type **`community`**, with **13** unique member slugs = 7 new + six existing canonicals. It is **not registered or owner-approved**. Therefore **zero `signal_sets/insert` and zero `signal_set_members/insert` operations** are staged. Membership is preserved in typed source editorial metadata for registration after an independent owner decision; do not silently invent a set UUID or set type.

## Provisional JSON operation counts

| Table | Insert proposals |
|---|---:|
| `signals` | 7 |
| `publications` | 11 |
| `signal_publications` | 20 |
| `signal_sets` / `signal_set_members` | 0 |
| **Total** | **38** |

## Instructions for the separate local DB Curator agent

1. Match the seven new source-relative signals against actual PostgreSQL via read-only `query_entities` (generate/page `signals__deduplication`) and `get_entity` by real UUID for close matches; reuse the 155 integration candidates, not only DB results. The **eight already known source duplicates must not be inserted again**.
2. Decide NEW / DUPLICATE / ENRICH / REJECT relative to live catalog for each remaining candidate. On DB duplicate, delete proposal `signals/insert`, map novel publication relationships to the actual canonical slug/UUID and optionally create a targeted reviewed `signals/update/<slug>.json` for real new information. Preserve canonical identity.
3. Reconcile **11 publication URLs** with live publication records and dedupe exact publication and relation identities before staging.
4. Copy only selected, owner-approved JSON to the **actual** ignored `tools/db-curator/pending/` on the operator's machine; do not clobber other agents' operations. Check deployed `recommendations` migration; run `list_pending_changes` and read-only `preview_changes` for the complete dependent plan.
5. `apply_changes` requires **additional explicit owner authorization for the specific plan and database**. This PR merge does not authorize DB changes, creation of the community set, or migration.

Static structural validation covered candidate keys, categories, areas/facets, pinned publication identities, all 20 unique associations, and **absence of any duplicate signal insert**. No local TypeScript compiler, Zod runtime validation or CI tests were run in the GitHub-only environment.
