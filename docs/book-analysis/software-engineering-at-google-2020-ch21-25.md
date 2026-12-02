# Software Engineering at Google (2020) — Batch 5: Chapters 21–25

**Consolidation status:** This five-chapter batch has been integrated into the single parent Draft PR #58. Historical references below to a separate open child or a pending integration describe the state when the batch was authored. Full CI checks and final independent editorial review remain outstanding; parent #58 is not merged into `master`.

## Source and authoring contract
- **Book:** Titus Winters, Tom Manshreck and Hyrum Wright (curators), *Software Engineering at Google: Lessons Learned from Programming Over Time*, O'Reilly Media, first edition, 2020. Title/author spelling checked against the supplied 602-page PDF.
- **Publisher reference:** https://oreil.ly/software-engineering-at-google
- **Source:** user-provided complete PDF, printed Chapter 21 pp. 429–458; Chapter 22 pp. 459–478; Chapter 23 pp. 479–504; Chapter 24 pp. 505–516; Chapter 25 pp. 517–545. This file is a paraphrased source-to-signal analysis; no source pages or diagrams are committed.
- **Parent:** #58; previous open child PRs: #59 (1–5), #60 (6–10), #61 (11–15), #65 (16–20). This final child is a *separate draft branch off the parent*, not a merger of those four siblings.
- **Rule:** an Iron Bro signal must identify a recurring repository-inspectable engineering decision or failure mechanism with specific diagnostics, realistic consequences, conditional remediation and false-positive exceptions. No special Google practices are mandatory for other repositories.
- **Stop boundary:** this is chapters 21–25, not a new open-ended source search. Final integration and CI are separate from the five chapter batches.

## Chapter-by-chapter analysis

| Chapter | Source discussions and disposition |
| --- | --- |
| **21. Dependency Management** | **No new ID.** “Conflicting Requirements and Diamond Dependencies” maps to **DE-007** (incompatible shared requirements under version fragmentation), not another diamond-dependency signal. “The Limitations of SemVer”, “SemVer Might Overpromise” and “Minimum Version Selection” support **DE-009** and consumer contract tests in **CC-032**: version labels are imperfect *estimates* of compatibility, but no mandatory MVS policy or prohibition of SemVer follows. “Considerations When Importing” enriches **DE-003** (trust/maintenance/provenance); compatibility support and upgrade ownership enrich **DE-010** (unmaintained dependencies); network maintenance cost enriches **DE-011** (transitive footprint). Distinct cross-branch source extensions for DE-007/DE-009 are applied in #65. |
| **22. Large-Scale Changes** | **No new ID.** “Barriers to Atomic Changes”, “The LSC Process: Sharding and Submitting; Testing” clarify **CC-037**: a machine-produced refactor needs adequate evidence for its claimed behavior preservation, especially across independently committed shards. They also strengthen **CI-005** (avoid unnecessary serialization and consider safe sharding), updated in #65. “The LSC Process: Cleanup” supports **AR-019** (leftover reachable paths) and **SEG-007** (new use of a deprecated symbol after the migration), both sourced on sibling #61. “Code Review” and atomic/multi-shard exceptions support **SEG-005** on sibling #60. No fixed PR-line cap, mandatory single atomic commit or Rosie/AST implementation requirement. |
| **23. Continuous Integration** | **New SEG-012** from “Continuous Testing: Release candidate testing; Production testing”: CI evidence must apply to the *effective* candidate deployed or be re-established after material changes, such as rebuilds and cherry-picks. **CI-002** enriched on presubmit/post-submit/RC tier boundaries; **CI-014** enriched on accessible diagnostic artifacts and finding the culprit; **CI-010** enriched on reproducibility versus deliberately live integration; **CI-019** and **TE-018** enriched with the “Google Takeout — Keeping it green” distinction between accountable quarantine and hidden failed coverage. The “Fast Feedback Loops” reference is added to existing **CI-001** on sibling #59 and “CI Challenges” flakiness to **TE-019** on sibling #61. The source explicitly allows nonexhaustive presubmit testing and carefully managed quarantines; those are not defects by themselves. |
| **24. Continuous Delivery** | **New SEG-013** from “Idioms of Continuous Delivery at Google: Phased rollout” and “Evaluating Changes in Isolation: Flag-Guarding Features”: a deployment with material blast radius needs proportionate containment and recovery. Chapter 24 also reinforces **SEG-012** and **CI-002** as above. “Striving for Agility: Setting Up a Release Train” discusses organizational release cadence, not a repository bug; no mandatory feature flag on every change, fixed canary percentage, release frequency, or zero-defect release rule. |
| **25. Compute as a Service** | **Canonical REL-014 enriched (publication only)** for “Connecting to a Service”: direct member addresses bypass a stable failover endpoint. **Canonical REL-019 substantively enriched** for “Managing State” and “Architecting for Failure”: a required recoverable workflow loses state kept solely on transient nodes or container storage. Both problems were independently cataloged from *Release It!* on the newer `master`; draft candidates SEG-014 and SEG-015 were consolidated into those existing records, not published as new signals. **New SEG-016** from “Rightsizing and autoscaling”: reservations that no longer match measured load and failover needs can cause avoidable outages/cost, not an automatic static-configuration violation. **TL-009** enriched for necessary but manual reprovisioning; **BE-001** enriched on duplicate mutating requests during rescheduling and ambiguous outcomes. The chapter explicitly recognizes managed scheduling, containerization, serverless and custom approaches as trade-offs; no universal Kubernetes/serverless/one-big-cluster requirement is adopted. |

## Change inventory — this child PR
- **3 new signals retained:** `SEG-012` — Deployed Artifact Is Not the Validated Release Candidate; `SEG-013` — High-Impact Deployment Lacks Bounded Rollout or Recovery Controls; `SEG-016` — Stale Compute Resource Reservations Hide Capacity Risk. **SEG-014 / SEG-015 candidates were withdrawn before integration** after identifying canonical REL-014 / REL-019 on current `master`.
- **13 substantively enriched existing records with canonical book citations:** `DE-003`, `DE-010`, `DE-011`, `CC-032`, `CC-037`, `CI-002`, `CI-014`, `CI-019`, `TE-018`, `CI-010`, `TL-009`, `BE-001`, `REL-019`.
- **1 existing record updated with Supporting Publications only:** `REL-014`.
- **1 analysis record:** this file, containing decisions from each of the five chapters, rejection reasons and merge-time attribution mapping.
- Previously authored SEG-001–SEG-011 remain on sibling branches; this child retains SEG-012, SEG-013 and SEG-016. IDs SEG-014 and SEG-015 are intentionally absent because their initially drafted concepts were consolidated into existing REL records. Their earlier Git history is not a published signal contract.

## Cross-child source-attribution additions
To avoid competing edits to a canonical record across branches, the following source-only references were applied directly to their existing owners:
- **Child #65, commit `f28c35c1eea0be69fd8fc0ef6dc27ec3dfb3d36c`:** `DE-007` (Ch. 21 diamond dependencies), `DE-009` (Ch. 21 SemVer/MVS), `CI-005` (Ch. 22 sharding/submit).
- **Child #61, commit `ec4976dd75c03efe2d9fd6aaeaa5b442814f6654`:** `AR-019` (Ch. 22 cleanup), `SEG-007` (Ch. 22 preventing reintroduction of removed symbols), `TE-019` (Ch. 23 flaky tests).
- **Child #60, commit `5f5229db9bd62870c7e8b052989d5bdfa3ca0070`:** `SEG-005` (Ch. 22 atomic-change limits and review exceptions).
- **Child #59, commit `57ba7aa07e84066fb980682c2f3028730f140e35`:** `CI-001` (Ch. 23 fast feedback).
- These **8 existing sibling records** are not duplicated in this child. Preserve these commits during parent #58 integration.

## Rejected, deduplicated or constrained source candidates (18)
1. **“All diamond dependencies are defects.”** Chapter 21 explains genuine incompatible shared contracts; version skew can also be safely isolated or tested. DE-007 already diagnoses the relevant risk.
2. **“SemVer is invalid; every project must adopt MVS or Live at Head.”** Chapter 21 explicitly presents trade-offs and uncertainty; CC-032/DE-009 address concrete compatibility or resolution failures.
3. **“Every dependency must be developed in one repository.”** Prefer coordinated ownership when appropriate, not mandatory monorepos.
4. **“Large dependency graphs are automatically bad.”** DE-011 requires avoidable material maintenance/security/performance burden.
5. **“Any large change must be a single atomic PR.”** Chapter 22 describes VCS/reviewer limitations and independent safe shards. Existing SEG-005 is narrower.
6. **“Every codemod needs a custom AST parser.”** Existing TL-001 and CC-037 distinguish unnecessary AST work from credible transformation validation.
7. **“A machine-generated change never needs human review.”** Chapter 22 discusses pattern-based review, exceptions and trust boundaries; evidence of checked invariants matters.
8. **“All flaky tests must block pre-submit forever.”** Chapter 23 differentiates test tiers and supports accountable quarantine; existing TE-019, TE-018 and CI-019 cover failure modes.
9. **“Disabling any test is an unconditional defect.”** Purposeful, owned, visible quarantine may preserve useful signals; only lost guarantees or unmanaged exceptions qualify.
10. **“Every test must run on every commit.”** Chapter 23 explicitly weighs speed and coverage; CI-002 and TE-004 cover proportionate test selection.
11. **“Always deploy the exact same environment values as staging.”** Chapter 23 advocates validating a meaningful candidate; safe environment-specific settings are legitimate. SEG-012 requires an evidence gap.
12. **“Every deploy must use feature flags, a release train and a fixed canary percentage.”** Chapter 24 practices are context-specific. SEG-013 requires materially unjustified blast radius/recovery risk.
13. **“Any production imperfection blocks every release.”** Chapter 24 acknowledges risk/quality trade-offs without excusing unverified critical behavior.
14. **“Containers, serverless or one global compute pool are mandatory.”** Chapter 25 explicitly compares alternatives; container choice alone is not a defect.
15. **“A stateless app cannot use memory or local disk.”** REL-019 requires a contradicted continuity contract, not a temporary cache.
16. **“All compute reservations must be autosized.”** SEG-016 requires observed misfit and relevant consequences; stable well-sized manual limits can be correct.
17. **New duplicate SEG-014 for transient service endpoints.** The newly merged REL-014 already checks the same stable-service-address violation; source attribution belongs on REL-014.
18. **New duplicate SEG-015 for volatile failover state.** REL-019 already identifies the same missing recovery contract. Extend its state-lifetime diagnosis and cite Chapter 25 rather than publish a second ID.

## Semantic overlap / falsification checklist
- **SEG-012 vs CI-010/DE-009/TE-024:** release-approved artifact/configuration differs from deployed candidate, not merely floating tools, dependency resolution or unverified wiring.
- **SEG-013 vs AR-025/SEG-012:** risk-proportionate exposure/containment controls, not specific runtime version incompatibility or candidate validation. A platform-provided progressive rollout may already satisfy the contract.
- **REL-014 vs BE-005/BE-004:** reuse the canonical failover-address signal for stale replica identity; generic timeouts and retry amplification remain distinct.
- **REL-019 vs AR-024/BE-001:** use the canonical failover-state signal when required workflow state cannot survive node replacement; an unreliable terminal write or retry-created duplicate effect are different mechanisms.
- **SEG-016 vs AR-023/AR-033:** workload resource reservation drift relative to measured demand, not unnecessary framework runtime costs or bottlenecks in a datastore.
- **TE-018/CI-019:** a specific weakened test versus a repeatedly ineffective required baseline. An owned known-failure quarantine is a counterexample to both until its actual guard loses meaning.
- Every new signal identifies an observable artifact/contract, an actionable causal mechanism, diagnostics, false-positive gates, and conditional remediation.
- Attribution describes the *book's technical reasoning*, not a verified production incident in Google or a claim that Iron Bro has observed the issue in a user repo.

## Validation and remaining integration work
- [x] Read user-supplied first-edition PDF chapters 21–25, inspect exact named sections and examples.
- [x] Check nearby canonical signals for overlap and extend them rather than create new IDs.
- [x] Retain three semantically distinct new signals, enrich thirteen existing signals and add one citation-only canonical reliability record after current-master deduplication.
- [x] Add eight chapter citations directly to existing sibling PR branches instead of creating conflicting duplicates.
- [x] Document every chapter, rejected groups and merge-time prerequisites.
- [ ] Execute repository lint/types/schema checks and verify parent assembly on one branch: GitHub-only authoring has not run full CI.
- [x] Recheck newer `master` catalog against this batch, consolidate SEG-014/SEG-015 into REL-014/REL-019, and preserve concurrent BE-001 source updates.
- [ ] Recheck all five children against `master` and reconcile any later source changes before final integration.
- [ ] Audit assembled retained SEG IDs (`SEG-001`–`SEG-013`, `SEG-016`), semantic uniqueness and supporting-publication references after all five children are integrated.
- [ ] Obtain review and explicit user authorization before merging.

**Source reading coverage is now 25 / 25 numbered chapters (100%) across five proposed child PRs; this does not mean the parent branch contains the child changes or that validation/merging is complete.** No child or parent PR is merged as part of this workflow.
