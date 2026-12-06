# Editorial handoff — Superpowers candidate extraction

**Status:** 15 draft candidates, **0 editorially accepted**, **0 imported**, **0 cross-source/catalog deduplication decisions**. Source: `obra/superpowers` at `22f0b463e7a5e579904dd6211a520321035526f7`. Every candidate is an independently worded engineering failure hypothesis, not a claim that Superpowers itself has the defect.

## Evidence and standalone review

Each record was inspected against the writing-signal checklist: problem condition and applicability, inspectable detection with false-positive gate, causal conditional consequences, scoped remediation with verification, explicit exceptions, all required typed metadata and pinned provenance. This is an **author self-review**, not a substituted runtime-agent evaluation. An independent agent should still pressure-test the records during integration. The repository MIT copyright notice identifies a rightsholder but does not verify authorship of every individual skill, so publication authors are intentionally omitted.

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
| `agent-task-handoff-omits-required-interfaces-or-acceptance-tests` | Fresh worker lacks an interface/decision from handoff; writing-plans + subagent-driven-development | Missing input contract, not missing proof criteria; standalone assessment: **pass (manual)** |
| `agent-work-resumption-lacks-durable-task-checkpoints` | Resumed agent lacks durable completed-task identity; subagent-driven-development + executing-plans + resuming | Existing durable orchestrator is valid alternative; standalone assessment: **pass (manual)** |
| `agent-skills-deployed-without-behavioral-validation` | Agent skill lacks behavioral evaluation against actual agents; writing-skills + testing-skills-with-subagents | Pure reference skills excluded; standalone assessment: **pass (manual)** |
| `implementation-plans-describe-steps-without-verifiable-results` | Plan task lacks an observable success standard; writing-plans | Verification contract, not API signature; standalone assessment: **pass (manual)** |
| `test-scope-mismatch-conceals-regressions-outside-target-file` | Affected dependency tests omitted from regression run; test-driven-development + verification-before-completion | Actual test scope, not report wording; standalone assessment: **pass (manual)** |

## Internal overlap deliberately separated

- **Independent oracle vs mock assertions:** The first can use only real code yet remain circular; the second can have valid expected literals but test the wrong subject.
- **Mock side effects vs incomplete fixture shape:** One removes a required operation, the other fabricates an impossible payload; both can be independently verified.
- **Agent evidence claim vs incomplete suite scope:** One is inaccurate reporting; the other is a missing regression check even if accurately reported.
- **Task handoff contracts vs plan proof conditions:** The former leaves an interface/decision ambiguous; the latter leaves success criteria unverifiable.
- **Parallel mutable workspace vs resumed checkpoint:** The former is simultaneous interference; the latter is duplicate/lost work after context reset.
- **Symptom patches vs unsafe filesystem fallback:** The latter is a concrete invalid-destination failure; some projects may have both, but they are not synonymous.

## Omitted ideas

Brainstorming meetings, mandatory wording formulas, reviewer politeness conventions, fixed number of review rounds, skill invocation ceremonies, choosing merge strategies, administrative branch cleanup, platform adapter setup and enforcing TDD on every trivial statement were **not** converted to code-quality signals merely for existing in upstream instructions. No claim is made that upstream's strongest process rules universally fit all projects.

## Validation status

- Static structural check (2026-12-06, against files fetched from PR head using GitHub connector): parsed all 15 candidate records and provenance objects and 11 publication records; validated required fields, valid categories/areas, slug/path alignment, six technology facet arrays and architectureStyles, source/reporter, publication resolution, exact pinned URLs and ESM index imports. **0 violations**. This is not a TypeScript compiler or Zod schema execution. All 15 standalone/false-positive/causal-remediation reviews are manual editorial checks, not executed agent evaluations.
- Package TypeScript typecheck, runtime schema parse, and full repository tests: **not executed by author**. This session's GitHub connector does not provide an executable repository checkout and the local runtime cannot retrieve GitHub files over the network. Independent CI is required; do not treat these as passed.
- No source text was copied into this branch. No global registries, shared authoring skills, migrations, published signals, DB tables, or other source folders were modified.
- **Integration reviewer must** compare candidate semantics against Matt Pocock candidates, already merged source candidates, and published Iron Bro signals using a compact catalog index and targeted detail fetches; decide **NEW / DUPLICATE / ENRICH / REJECT / HOLD** for each candidate before parent integration. This author did not undertake that cross-source comparison.
