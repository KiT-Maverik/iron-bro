# Source coverage — obra/superpowers

- Source repository: https://github.com/obra/superpowers
- Analyzed branch: `main`, immutable snapshot: `22f0b463e7a5e579904dd6211a520321035526f7` (observed and analyzed 2026-12-06)
- Git tree: **236 tracked blobs**, **15 top-level skill entry files** (`skills/*/SKILL.md`) and **65 other files under `skills/`**. Complete tree listing was enumerated via pinned recursive Git tree; no truncation.
- All **15 SKILL.md** entries were examined for relevance. The **12 supporting documents listed below** were selectively inspected for concrete failure mechanisms. Other 53 auxiliary files under `skills/` were inventoried but not individually reviewed; they are primarily runnable helper scripts, platform adapters, prompt templates, reference conventions and support assets, not independent SKILL.md entry points.
- License: MIT (repository LICENSE at analyzed commit; copyright 2025 Jesse Vincent). No additional license files in the pinned 236-file tree. No upstream code or SKILL prose copied into deliverables.
- Source review does not imply upstream endorsement or editorial acceptance; zero upstream source trees are vendored here.

## Skill-by-skill disposition

| Pinned upstream skill | Disposition | Reason |
|---|---|---|
| [`brainstorming`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/brainstorming/SKILL.md) | Context only | Product discovery, design approval and collaboration workflow; no independent defect without project-specific evidence |
| [`diagnosing-superpowers`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/diagnosing-superpowers/SKILL.md) | Context only | Session triage and evidence citation process; no new general code/agent failure mechanism beyond existing candidates |
| [`dispatching-parallel-agents`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/dispatching-parallel-agents/SKILL.md) | Candidate | Concrete concurrent mutable-workspace interference risk |
| [`executing-plans`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/executing-plans/SKILL.md) | Candidate | Reproducible task completion and durable checkpoint evidence |
| [`finishing-a-development-branch`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/finishing-a-development-branch/SKILL.md) | Excluded | Git branch merge/push choice and worktree cleanup procedure; process mechanics only |
| [`receiving-code-review`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/receiving-code-review/SKILL.md) | Candidate | Unverified suggestion can violate working project contracts |
| [`requesting-code-review`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/requesting-code-review/SKILL.md) | Candidate | Review evidence and validation of recommendations |
| [`subagent-driven-development`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/SKILL.md) | Candidate | Task handoff, workspace isolation, persistent progress and verification evidence |
| [`systematic-debugging`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/SKILL.md) | Candidate | Downstream symptom patching, invalid path propagation and timing-dependent tests |
| [`test-driven-development`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/SKILL.md) | Candidate | Independent test oracles, mock boundaries, contract-faithful fixtures and verification scope |
| [`using-git-worktrees`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/using-git-worktrees/SKILL.md) | Candidate | Separate writable worktrees when autonomous workers run concurrently |
| [`using-superpowers`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/using-superpowers/SKILL.md) | Excluded | Skill discovery and tool invocation conventions; no project-intrinsic defect |
| [`verification-before-completion`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion/SKILL.md) | Candidate | Unsubstantiated completion/passing claims and verification scope mismatch |
| [`writing-plans`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans/SKILL.md) | Candidate | Implementation handoffs and verifiable acceptance criteria |
| [`writing-skills`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-skills/SKILL.md) | Candidate | Behavioral validation of agent skills instead of prose-only checks |

## Supporting files inspected

- [`skills/test-driven-development/writing-good-tests.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/test-driven-development/writing-good-tests.md)
- [`skills/systematic-debugging/root-cause-tracing.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/root-cause-tracing.md)
- [`skills/systematic-debugging/defense-in-depth.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/defense-in-depth.md)
- [`skills/systematic-debugging/condition-based-waiting.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/condition-based-waiting.md)
- [`skills/subagent-driven-development/references/preflight.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/references/preflight.md)
- [`skills/subagent-driven-development/references/fix-loop.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/references/fix-loop.md)
- [`skills/subagent-driven-development/references/cannot-verify.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/references/cannot-verify.md)
- [`skills/subagent-driven-development/references/handling-reports.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/references/handling-reports.md)
- [`skills/subagent-driven-development/references/resuming.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/references/resuming.md)
- [`skills/subagent-driven-development/references/final-review.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/subagent-driven-development/references/final-review.md)
- [`skills/requesting-code-review/code-reviewer.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/requesting-code-review/code-reviewer.md)
- [`skills/writing-skills/references/testing-skills-with-subagents.md`](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-skills/references/testing-skills-with-subagents.md)

## Explicit limits

Repository installation/plugin code, `docs/` historical design plans, tests of upstream harnesses, bundled shell/server implementation, platform-specific invocation lookup tables, and visual assets were outside source-skills signal extraction. They are not represented as reviewed. Other non-entry reference files were inventoried only. No files were inaccessible among the 15 entry-point skills or 12 named supporting documents. Cross-source/catalog comparison is deliberately excluded by the integration protocol.
