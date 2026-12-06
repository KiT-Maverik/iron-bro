# Iron Bro: parallel skills-source integration protocol

## Branch ownership / scope

- Integration parent: `feat/matt-pocock-skill-candidates` (Draft PR #160). **All source PRs target this branch**, not `develop` or `master`.
- Each source PR has exactly one independently owned branch, based on the parent's common skill-writing commit, and edits **only** `new skills/<source-key>/`. No agent rebases, force-pushes to or merges into the parent without the integration review.
- External source intake and complete publication metadata follow `studio/skills/processing-external-sources/SKILL.md`. The canonical content standard is `studio/skills/signal-requirements/SKILL.md`; operations follow `studio/skills/working-with-signals/SKILL.md`. The existing `studio/skills/writing-signal/SKILL.md` is a compatibility entrypoint for all 16 assigned source PRs. In a source PR, use `new skills/REVIEW-QUEUE.json` to obtain the upstream pinned SHA. If the snapshot becomes unreachable, document the new SHA and why; do not silently follow moving HEAD.
- Agents can run in parallel, but **deduplication and merges are intentionally sequential in this chat**. Source-specific folders prevent write conflicts. The source inventory is not evidence a source was fully reviewed until the agent completes its PR.

## Agent task: when told "do <PR-number>"

1. Read the PR description, root `writing-signal` entrypoint and the canonical `signal-requirements` and `working-with-signals` skills (fetch read-only from the latest parent branch when absent on the older child commit); checkout **the existing PR head branch**.
2. Read `studio/skills/processing-external-sources/SKILL.md`; fetch the exact upstream repo at pinned commit and record default branch HEAD **at completion** separately from the analyzed snapshot; inventory `SKILL.md`, relevant linked instructions and individual file licenses. Review content, not just names and README.
3. Derive distinct, source-grounded engineering problem hypotheses without targeting a number or prejudging their eventual statistical usefulness. Skip generic how-to and product UI usage. Some sources legitimately yield zero.
4. Create one `PublishedSignalSeed`-typed .ts candidate per problem plus independently typed `PublicationSeed` records with pinned skill URLs; write `remediation` as contextual **recommendations**, not a repair-agent implementation prompt; put all work inside the assigned `new skills/<source-key>/`.
5. Write source-scoped provenance, complete coverage notes, per-candidate evidence, internal overlap and exclusions. Verify official/employee affiliation; for company-affiliated sources create **source-local candidate-to-company-set membership proposals** using canonical `company-*` slugs when they exist. For recognized influential authors propose unregistered **Legends** sets with justification. Run appropriate static/schema checks and report exact commands/results.
6. No full-copy third-party source trees in mergeable diff; don't add vendor source text verbatim. No DB writes, no migrations or live set registrations.
7. Commit and push to this PR **without creating another PR, without marking ready and without merging**. Summarize counts and remaining concerns in this PR.

## Integration reviewer workflow (owner of merges)

1. Choose one completed child PR, keeping others draft; **review the actual diff** and check it stays inside its assigned source folder.
2. Confirm pinned SHA, skill coverage, license and direct versioned publication links. Sample source passages and verify every candidate is grounded and independently written. If the original source leaves `consequences` underexplained, permit targeted research to substantiate the causal mechanism; verify nontrivial supplemental claims against their sources. Do **not** require a publication entry for every consulted article: retain only nonredundant, materially supporting citations and keep optional research notes in source-local provenance.
3. Validate each candidate against `signal-requirements`: self-contained investigation, applicability/context, evidence criteria, conditional risks, **recommendations** and exceptions; inspect all fields/taxonomy and independent copyright-safe wording. Reject unsupported or non-problem text, not candidates merely judged insufficiently important; actual value is learned from statistics.
4. Perform **semantic deduplication** against (a) Matt Pocock candidates, (b) already-integrated source PRs and (c) existing Iron Bro catalog. Use a compact index or targeted catalog search to shortlist; then open only the potential matches. **NEVER bulk-read ~780 existing signal files**. Similar titles are not proof of a duplicate; identical failure mechanism and detection/applicability are decisive.
5. For each candidate assign one decision, recording mapping in a review table/file **within the source PR**:
   - `NEW`: distinct actionable problem; accept this candidate after validation.
   - `DUPLICATE`: existing signal already expresses it; do **not** create a second signal. Attach new skill as `supportingPublications` on the canonical signal at a later permitted integration/import step. If the source adds no substantive insight, the link alone is sufficient.
   - `ENRICH`: a duplicate contains genuinely new detection, applicable contexts, risks, exceptions or remediation; improve the **canonical** signal while retaining its identity, then add its publication.
   - `REJECT`: no identifiable problem, unsupported source claim, incoherent or uninvestigable text; not an unsupported prediction of low statistical value.
   - `HOLD`: uncertainty requires explicit owner decision; don't silently merge it.
6. Review and reconcile source-origin **company and Legends memberships**. For any DUPLICATE/ENRICH outcome, associate the **existing canonical signal** with the newly cited publication and justified organization/Legends set (no duplicate signal row). Reuse existing canonical company set slugs. Only after approval create new company/Legend sets with proper type assignment and registry/importer changes; never invent UUIDs.
7. Do not import candidate duplicates. Ensure every accepted source publication is uniquely identified by canonical URL; reuse publication records where the URL already exists. Source authors are not reporter profiles. No DB-generated UUIDs/indexes.
8. Record exactly which source SHA was actually analyzed, candidate counts and outcome (accepted/new/duplicate/enriched/rejected), and update the global source review registry (PR #161 or its merged successor) **serially** as integrations complete. Do not let parallel agents edit that shared file.
9. When the child has no remaining unacceptable candidates/source copies and the outcomes are recorded, merge child into the integration parent; use standard repo merge policy and avoid unnecessary history rewriting.
10. **Before merging the integration parent to `develop`**, remove temporary `new skills/metapokok/source-skills/` (PR #160 merge blocker), check all child source copies are absent, reconcile canonical bibliographic slugs, validate trusted registries/imports as explicitly authorized, and run applicable CI/type/schema checks. Do not execute database imports without owner authorization.

## Guardrails

- Candidate PR != production import; a typed TypeScript seed is not automatically loaded by the DB importer.
- No invented source attribution, compatibility guarantees, author's approval, or causal certainty.
- Every signal must independently support a coding agent's **hypothesis investigation and human explanation**; it is not a final finding or a repair prompt. Never reference other signals by ephemeral ID/code in its text.
- Contributors can work simultaneously **only in separate folders**. If the parent branch moves, review GitHub PR base/diff carefully and rebase/merge the parent only if necessary for conflicts; never replace someone else's changes.
- All source licensing must be checked individually, particularly repositories aggregating community-contributed skills and repositories with per-directory licenses.
- Prefer an accurate, small catalog with rich supporting publications over inflated duplicate signal counts.

## Source queue

`new skills/REVIEW-QUEUE.json` records **observed upstream HEADs on 2026-12-06** before starting work. Each source agent must create its own `new skills/<source-key>/SOURCE-REVIEW.json` with the **actual analyzed snapshot**. Unreviewed queue entries must not be called completed reviews.
