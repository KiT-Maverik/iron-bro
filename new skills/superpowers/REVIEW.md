# Editorial handoff — Superpowers candidate extraction

**Status:** 15 originally extracted ideas → **7 source-unique candidate files** + **8 deduplicated into six prior canonical signals**. No PostgreSQL import. Source: `obra/superpowers` at `22f0b463e7a5e579904dd6211a520321035526f7`. Every candidate is an independently worded engineering failure hypothesis, not a claim that Superpowers itself has the defect.

## Evidence and standalone review

Each record was inspected against the writing-signal checklist: problem condition and applicability, inspectable detection with false-positive gate, causal conditional consequences, contextual recommendations and potential verification, explicit exceptions, all required typed metadata and pinned provenance. This is an **author self-review**, not a substituted runtime-agent evaluation. An independent agent should still pressure-test the records during integration. The repository MIT copyright notice identifies a rightsholder but does not verify authorship of every individual skill, so publication authors are intentionally omitted.

| Candidate | Observable failure and supported source | Self-review notes |
|---|---|---|
| `test-expected-values-recomputed-from-production-logic` | Test oracle reuses the calculation being tested; test-driven-development + writing-good-tests | Specific shared-algorithm mutation; distinct from mock checks; standalone assessment: **pass (manual)** |
| `test-assertions-observe-mocks-instead-of-system-behavior` | Mock assertion does not observe product behavior; test-driven-development + writing-good-tests | Distinguish real collaborator protocol from mock-only proof; standalone assessment: **pass (manual)** |
| `mocked-dependencies-hide-required-side-effects` | Higher-level stub swallows a downstream-required side effect; test-driven-development + writing-good-tests | Distinct from mock presence and fixture completeness; standalone assessment: **pass (manual)** |
| `test-fixtures-omit-contract-required-fields` | Fake API payload lacks the real contract shape; test-driven-development + writing-good-tests | Distinct from side-effect swallowing; standalone assessment: **pass (manual)** |
| `asynchronous-tests-synchronize-with-arbitrary-delays` | Guessed sleep replaces readiness signal; systematic-debugging + condition-based-waiting | Real timing requirements excluded; standalone assessment: **pass (manual)** |
| `bug-fix-patches-symptom-without-locating-fault-origin` | Downstream patch masks upstream bad-data producer; systematic-debugging + root-cause-tracing | Emergency containment explicitly excluded; standalone assessment: **pass (manual)** |
| `unsafe-fallback-path-propagates-to-mutating-command` | Empty/default path reaches filesystem/git mutation; systematic-debugging + root-cause-tracing + defense-in-depth | Concrete destination invariant; not generic validate-input slogan; standalone assessment: **pass (manual)** |
| `code-review-suggestions-applied-without-contract-verification` | Reviewer advice overrides actual project contract; receiving-code-review + requesting-code-review | Verified reviewer corrections are safe; standalone assessment: **pass (manual)** |
| `agent-completion-claims-lack-current-verification-evidence` | Claim of passing/fixed outruns checks on current revision; verification-before-completion + test-driven-development | Reporting accuracy, not size of test suite; standalone assessment: **pass (manual)** |
| `parallel-agents-mutate-the-same-unisolated-workspace` | Concurrent agents share mutable state/files; dispatching-parallel-agents + using-git-worktrees + subagent-driven-development | Safe isolated/read-only cases excluded; standalone assessment: **pass (manual)** |
| `agent-task-handoff-omits-required-interface-contracts` | Fresh worker lacks an interface/decision from handoff; writing-plans + subagent-driven-development | Missing input contract, not missing proof criteria; standalone assessment: **pass (manual)** |
| `agent-work-resumption-lacks-durable-task-checkpoints` | Resumed agent lacks durable completed-task identity; subagent-driven-development + executing-plans + resuming | Existing durable orchestrator is valid alternative; standalone assessment: **pass (manual)** |
| `agent-skills-deployed-without-behavioral-validation` | Agent skill lacks behavioral evaluation against actual agents; writing-skills + testing-skills-with-subagents | Pure reference skills excluded; standalone assessment: **pass (manual)** |
| `implementation-plans-describe-steps-without-verifiable-results` | Plan task lacks an observable success standard; writing-plans | Verification contract, not API signature; standalone assessment: **pass (manual)** |
| `test-scope-mismatch-conceals-regressions-outside-target-file` | Affected dependency tests omitted from regression run; test-driven-development + verification-before-completion | Actual test scope, not report wording; standalone assessment: **pass (manual)** |

## Specific upstream evidence (source-only, before cross-source deduplication)

These are the failure mechanisms motivating each candidate, not claims of defects found in the upstream repository. Each link is pinned to the reviewed commit. Candidate text is independently authored; no upstream prose is imported.

| Candidate | Pinned evidence and relevance |
|---|---|
| `agent-task-handoff-omits-required-interface-contracts` | [`skills/writing-plans/SKILL.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans/SKILL.md): Task Structure → Interfaces: the brief names what later tasks consume, including exact names and signatures |
| `implementation-plans-describe-steps-without-verifiable-results` | [`skills/writing-plans/SKILL.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans/SKILL.md): Step Granularity / verification steps: expected outputs and tests distinguish completed work from merely executed commands |
| `test-expected-values-recomputed-from-production-logic` | [`skills/test-driven-development/writing-good-tests.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/writing-good-tests.md): Principle 1 → Derive expectations independently: a shared query builder can make both assertion sides agree |
| `test-assertions-observe-mocks-instead-of-system-behavior` | [`skills/test-driven-development/writing-good-tests.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/writing-good-tests.md): Principle 2 → The mock earns no assertions: mock-placeholder checks fail to exercise the real component |
| `mocked-dependencies-hide-required-side-effects` | [`skills/test-driven-development/writing-good-tests.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/writing-good-tests.md): Mock at the right level: a high-level tool mock may suppress a configuration write needed by downstream logic |
| `test-fixtures-omit-contract-required-fields` | [`skills/test-driven-development/writing-good-tests.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/writing-good-tests.md): Mirror real data completely: test payloads must model fields required by actual consumers |
| `asynchronous-tests-synchronize-with-arbitrary-delays` | [`skills/systematic-debugging/condition-based-waiting.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/condition-based-waiting.md): Core pattern contrasts guessed sleep with polling readiness; explicitly permits a short polling interval and justified timing tests |
| `bug-fix-patches-symptom-without-locating-fault-origin` | [`skills/systematic-debugging/root-cause-tracing.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/root-cause-tracing.md): Example traces a failing git init through callers back to an uninitialized directory value |
| `unsafe-fallback-path-propagates-to-mutating-command` | [`skills/systematic-debugging/defense-in-depth.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/defense-in-depth.md): Entry and environment guards on a working directory protect a mutating git operation |
| `code-review-suggestions-applied-without-contract-verification` | [`skills/receiving-code-review/SKILL.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/receiving-code-review/SKILL.md): Source-Specific Handling / YAGNI: check reviewer advice against real callers and supported platform contracts |
| `agent-completion-claims-lack-current-verification-evidence` | [`skills/verification-before-completion/SKILL.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion/SKILL.md): Gate Function: prove claims using the actual command, scope, result and current revision |
| `parallel-agents-mutate-the-same-unisolated-workspace` | [`skills/dispatching-parallel-agents/SKILL.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/dispatching-parallel-agents/SKILL.md): Identify independent domains / shared state: unrelated investigators can run concurrently only when writes do not interfere |
| `agent-work-resumption-lacks-durable-task-checkpoints` | [`skills/subagent-driven-development/references/resuming.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/references/resuming.md): Recovery ledger identifies completed task commits, last fix rounds and next actions after context loss |
| `agent-skills-deployed-without-behavioral-validation` | [`skills/writing-skills/references/testing-skills-with-subagents.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-skills/references/testing-skills-with-subagents.md): Baseline/positive/pressure evaluation tests whether an agent actually applies a skill, beyond syntactic correctness |
| `test-scope-mismatch-conceals-regressions-outside-target-file` | [`skills/test-driven-development/SKILL.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/SKILL.md): Verify GREEN: targeted test passing is not evidence that dependent/project-wide tests were run |

## Internal overlap deliberately separated

- **Independent oracle vs mock assertions:** The first can use only real code yet remain circular; the second can have valid expected literals but test the wrong subject.
- **Mock side effects vs incomplete fixture shape:** One removes a required operation, the other fabricates an impossible payload; both can be independently verified.
- **Agent evidence claim vs incomplete suite scope:** One is inaccurate reporting; the other is a missing regression check even if accurately reported.
- **Task handoff contracts vs plan proof conditions:** The former concerns a shared consumer-facing interface (field names, signatures, errors); the latter concerns how a plan demonstrates that an outcome is correct. References to acceptance tests were removed from the first candidate's title and applicability to avoid bundling both problems.
- **Parallel mutable workspace vs resumed checkpoint:** The former is simultaneous interference; the latter is duplicate/lost work after context reset.
- **Symptom patches vs unsafe filesystem fallback:** The latter is a concrete invalid-destination failure; some projects may have both, but they are not synonymous.

## Omitted ideas

Brainstorming meetings, mandatory wording formulas, reviewer politeness conventions, fixed number of review rounds, skill invocation ceremonies, choosing merge strategies, administrative branch cleanup, platform adapter setup and enforcing TDD on every trivial statement were **not** converted to code-quality signals merely for existing in upstream instructions. No claim is made that upstream's strongest process rules universally fit all projects.

## Validation status

- Static structural check (2026-12-06, against files fetched from PR head using GitHub connector): parsed all 15 candidate records and provenance objects and 11 publication records; validated required fields, valid categories/areas, slug/path alignment, six technology facet arrays and architectureStyles, source/reporter, publication resolution, exact pinned URLs and ESM index imports. **0 violations**. This is not a TypeScript compiler or Zod schema execution. All 15 standalone/false-positive/causal-recommendations reviews are manual editorial checks, not executed agent evaluations. A subsequent audit against the current writing-signal contract narrowed the handoff candidate to interfaces only, removed an unrelated agent-workflows area from the mocked-dependency test signal, made the generic root-cause signal cross-cutting, and explicitly excluded bounded polling as a false positive.
- Package TypeScript typecheck, runtime schema parse, and full repository tests: **not executed by author**. This session's GitHub connector does not provide an executable repository checkout and the local runtime cannot retrieve GitHub files over the network. Independent CI is required; do not treat these as passed.
- No source text was copied into this branch. No global registries, shared authoring skills, migrations, published signals, DB tables, or other source folders were modified.
- **Integration reviewer must** compare candidate semantics against Matt Pocock candidates, already merged source candidates, and published Iron Bro signals using a compact catalog index and targeted detail fetches; decide **NEW / DUPLICATE / ENRICH / REJECT / HOLD** for each candidate before parent integration. This author did not undertake that cross-source comparison.

## Integration review (2026-12-06): eight resolved duplicates

All 15 original candidates compared with **155** previous integrated source candidates, considering problem mechanisms, applicability, detection and exceptions — not title alone. The original evidence table above is a **historical extraction index**; the following eight TS files and index imports were removed. Publications are transferred to canonical source files, and `signal-set.ts` preserves source membership through canonical slugs. PostgreSQL is out of this review's scope.

| Removed candidate | Canonical action |
| --- | --- |
| `agent-skills-deployed-without-behavioral-validation` | **DUPLICATE** → `agent-skill-changed-without-representative-execution-tests` (anthropic); publication(s): `superpowers-skill-writing-skills` |
| `agent-task-handoff-omits-required-interface-contracts` | **DUPLICATE** → `lossy-agent-handoff` (metapokok); publication(s): `superpowers-skill-writing-plans`, `superpowers-skill-subagent-driven-development` |
| `agent-work-resumption-lacks-durable-task-checkpoints` | **DUPLICATE** → `lossy-agent-handoff` (metapokok); publication(s): `superpowers-skill-subagent-driven-development`, `superpowers-skill-executing-plans` |
| `implementation-plans-describe-steps-without-verifiable-results` | **DUPLICATE** → `vague-agent-completion-criteria` (metapokok); publication(s): `superpowers-skill-writing-plans` |
| `mocked-dependencies-hide-required-side-effects` | **DUPLICATE** → `internal-collaborator-mocking` (metapokok); publication(s): `superpowers-skill-test-driven-development` |
| `test-assertions-observe-mocks-instead-of-system-behavior` | **DUPLICATE** → `internal-collaborator-mocking` (metapokok); publication(s): `superpowers-skill-test-driven-development` |
| `test-expected-values-recomputed-from-production-logic` | **DUPLICATE** → `non-independent-test-oracle` (metapokok); publication(s): `superpowers-skill-test-driven-development` |
| `unsafe-fallback-path-propagates-to-mutating-command` | **DUPLICATE** → `destructive-operation-uses-untrusted-target-path` (addy-osmani); publication(s): `superpowers-skill-systematic-debugging` |

The remaining seven records investigate separate mechanisms: stale completion claims without evidence, time sleeps replacing readiness, downstream symptom patching, blind application of reviewer advice, parallel agents sharing a writable workspace, API fixture contract omissions and too-narrow regression verification. The review kept these separate from neighboring generic testing and handoff issues where the trigger/evidence differs. All seven use canonical `recommendations`, not historical `remediation`.

**Proposed source test set:** `superpowers-agent-engineering`, type `community`, unregistered; 7 new + six earlier canonical members. **No** new set or membership DB operations are staged until approved. Publication URLs remain pinned to `22f0b463e7a5e579904dd6211a520321035526f7` and independently written. Strict JSON proposals are outside the active MCP queue, under `tools/db-curator/handoffs/superpowers/pending/`. Execution of full TS/Zod tests unavailable here; static structure can be audited without claiming CI passed.

