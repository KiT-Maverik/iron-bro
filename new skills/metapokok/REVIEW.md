# Matt Pocock candidate editorial record — source-corpus review in progress

Review the 41 active proposals in [candidates/](candidates/) one by one against their pinned `provenance.sourcePaths`. Review decisions should be recorded here or in a follow-up PR; **do not change published signal records or import data in this stage**.

For each candidate, check:

- [ ] Evidence: identify a specific statement or worked example in the referenced upstream file; resolve each `supportingPublications[]` slug through `publications.ts`, open its pinned URL and check that it points to a real originating `SKILL.md`, and distinguish direct source principle from our inference.
- [ ] Problem focus: can an agent detect a concrete bad state in a repository, tests, agent instructions or a relevant diff? A process suggestion alone is not a defect.
- [ ] Detection: specify what artifacts to inspect and what evidence is needed; don't claim a defect from stylistic preference or file absence alone.
- [ ] False positives: document valid exceptions, especially public/private seams, mocking, architecture trade-offs, absent specs, external constraints and model-dependent prompting claims.
- [ ] Granularity: separate distinct failure mechanisms while noting overlapping candidates **within this extraction**. External catalog matching is deferred.
- [ ] Metadata: verify category, areas, generalized applicability; use empty technology facets only when unclassified, not as a claim of universal applicability.
- [ ] Attribution: every originating skill is listed by a `supportingPublications` slug with a pinned URL in `publications.ts`; supporting reference documents are in `provenance.sourcePaths`; no unsupported statements of Matt Pocock's endorsement.
- [ ] Outcome: `accept` / `revise` / `reject`, with a short evidence-backed rationale.

## Candidate overlap to inspect during editorial review

- Resolved: `tautological-test` merged into `non-independent-test-oracle` (circular test oracle, including output-as-expected-value).
- Resolved: `pass-through-abstraction` merged into `shallow-module` (low-leverage intermediary with no useful encapsulation); `hypothetical-extension-point` remains distinct because its failure is speculative, unused extension capability.
- Resolved: `private-implementation-testing` merged into `implementation-coupled-test` (private structure is one manifestation of implementation coupling). `internal-collaborator-mocking` and `test-verification-side-channel` remain separately investigable.
- `scattered-agent-instructions`, `duplicated-agent-instructions`, `agent-documentation-sprawl`: separate fragmentation, duplication and document volume.
- `weak-skill-invocation-trigger`, `mismatched-skill-invocation-mode`, `orphaned-agent-context-pointer`: distinguish bad trigger wording, routing policy and broken reachability.
- `partial-requirement-implementation` versus `specification-implementation-mismatch`: missing scope versus contradictory behavior.
- `leaky-module-boundary` versus `unenforced-package-boundaries`: observed dependency violation versus missing enforcement; consider merging if evidence is the same.

## Known Fowler baseline

The upstream [code-review skill](source-skills/skills/engineering/code-review/SKILL.md) includes 12 Fowler smells: Mysterious Name, Duplicated Code, Feature Envy, Data Clumps, Primitive Obsession, Repeated Switches, Shotgun Surgery, Divergent Change, Speculative Generality, Message Chains, Middle Man, and Refused Bequest. They are **not** added as 12 new candidate seeds here. Consider later whether the upstream repo provides useful supporting provenance for existing Iron Bro signals, only in the owner-authorized dedup/import stage.

## Never do in this PR

Do not scan the published catalog, assign DB UUIDs, invent `CATEGORY-NNN` codes, create reporter attributions, seed a live test set, perform DB migrations, or add these files to the trusted `db-migrations` registries.

## URL and publication schema

Each candidate now satisfies the exact existing `PublishedSignalSeed` type, with `supportingPublications: string[]` of canonical-format slugs. Their source metadata is an independently typed `PublicationSeed[]` registry in `publications.ts`, including immutable URLs. The source registry must be reconciled and registered with the trusted bibliography only after review; candidate seeds themselves are not registered. Before merging, remove the temporary `source-skills/` copy and verify that none of its files remain in the final diff.

## Merge blocker

- [ ] Remove all original `source-skills/` files from the branch before merging. Keep their pinned source URLs and source commit in the signal and publication records, so they can be consulted for future signal enrichment.

## PR #194 corrections

Two redundant active Matt Pocock candidates were removed following full-record mechanism comparison: `tautological-test` → `non-independent-test-oracle` and `private-implementation-testing` → `implementation-coupled-test`. Both canonical records were expanded to preserve relevant detection, acceptable cases, consequences and recommendations. The original single source publication and proposed Legends membership remain attached to the surviving source set, with no database writes. Full pinned-source and remaining corpus review is still required.

A further PR #194 alias was reconciled: `pass-through-abstraction` → `shallow-module`. The earlier canonical retains both existing source citations and now covers pass-through wrappers as one symptom of the same low-leverage abstraction mechanism. No public database access was used.

PR #194 also consolidated `implicit-invocation-order` into `hidden-interface-preconditions`: an undocumented required call order is a temporal precondition, so the earlier canonical now describes explicit state/ordering validation and legitimate sequential protocols. This was a Git-corpus merge only, not DB deduplication.

The `test-verification-side-channel` proposal was consolidated into the earlier `implementation-coupled-test` canonical: verifying public behavior solely through an internal database/event side channel is a case of implementation-coupled tests. The canonical now explicitly tests public contract reachability and recognizes legitimate persistence/audit assertions.
