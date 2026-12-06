# Sentry Skills source coverage

- Repository: [getsentry/skills](https://github.com/getsentry/skills); canonical source branch: `main`.
- Actual analyzed pinned snapshot: `a582c51ee29d0f35e6ac321340796f77d43da733`; observed and inspected **2026-12-06**. The inspected git tree is non-truncated.
- Inventory: **31 canonical `skills/*/SKILL.md` files**; 8 candidate-producing sources, 10 context-only, 13 excluded; **0 inaccessible**. All 31 primary files were retrieved at the pinned SHA and screened; relevant supporting files were inspected in detail. This is **source coverage, not acceptance** of extracted candidates.
- Original tree: `skills/` is canonical; `.agents/skills` is a mirror and `CLAUDE.md` is a symlink to `AGENTS.md`. Subagents under `agents/` are not additional `SKILL.md` documents.
- Supporting materials actually inspected: root `README.md`, `AGENTS.md`, `LICENSE`; `django-access-review/references/{tenant-isolation,django-views,drf-permissions}.md`; `gha-security-review/references/{pwn-request,expression-injection,permissions-and-secrets,comment-triggered-commands,ai-prompt-injection-via-ci,runner-infrastructure,supply-chain}.md`; `secret-serialization/references/{python,javascript-typescript}.md`; `skill-scanner/references/{prompt-injection-patterns,permission-analysis}.md`; `security-review/references/{logging,error-handling,data-protection}.md`; `triage-frontend-issues/references/archive-criteria.md`; `django-perf-review/LICENSE`; `security-review/LICENSE`.
- **Coverage limit:** other linked specs, additional reference files and bundled scripts were inventoried from the tree but not all read line by line; this review does not claim that those secondary files were all inspected. No source file was copied into the PR.

## Licensing and caveats

- Root `LICENSE` is **Apache-2.0** (copyright Sentry / Functional Software, Inc.). `skills/django-perf-review/LICENSE` also states Apache-2.0 and original content.
- `skills/security-review/LICENSE` explicitly identifies reference material derived from **OWASP Cheat Sheet Series (CC BY-SA 4.0)**; those reference documents have independent attribution/share-alike conditions. `skills/django-access-review/SKILL.md` has an OWASP CC BY-SA attribution comment and names `LICENSE` in frontmatter, but no corresponding per-directory LICENSE appears in the pinned tree. Do not assume the root license overrides third-party content.
- The security-model skill also mentions an adaptation from OpenAI Codex Security (Apache-2.0). For this review, all signal text is new independent analysis; version-pinned source citations retain provenance, and no verbatim upstream material was committed. Legal reuse of source wording or derivative documentation must be assessed separately.
- This repository's README explicitly directs production Sentry setup and debugging skills to **getsentry/sentry-for-ai**, which is a different repository and **not** analyzed here. Thus no unsupported claim is made that these 31 skills cover Sentry SDK instrumentation generally.

## Canonical skill inventory

| Pinned `SKILL.md` | Classification | Reason |
|---|---|---|
| [`skills/agents-md/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/agents-md/SKILL.md) | context-only | Agent-documentation guidance; no additional distinct failure mechanism beyond proposed skill/trust controls |
| [`skills/blog-writing-guide/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/blog-writing-guide/SKILL.md) | excluded | Editorial writing guidance rather than a reviewable software defect |
| [`skills/brand-guidelines/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/brand-guidelines/SKILL.md) | excluded | Sentry brand copy policy, not a code engineering failure |
| [`skills/browse-local-sentry/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/browse-local-sentry/SKILL.md) | excluded | Internal dev-browser troubleshooting and login workflow, not transferable defect detection |
| [`skills/claude-settings-audit/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/claude-settings-audit/SKILL.md) | context-only | Permissions inventory workflow informs agent-tool least privilege; not a separate signal |
| [`skills/code-review/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/code-review/SKILL.md) | context-only | Broad review checklist; concrete ORM and security mechanisms grounded in specialized skills |
| [`skills/code-simplifier/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/code-simplifier/SKILL.md) | context-only | General style-preserving refactoring instructions; not a distinct failure mechanism |
| [`skills/commit/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/commit/SKILL.md) | excluded | Local git commit convention only |
| [`skills/create-branch/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/create-branch/SKILL.md) | excluded | Local branch naming workflow only |
| [`skills/django-access-review/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/django-access-review/SKILL.md) | candidate-source | Object access and collection tenant scoping; assessed supporting references |
| [`skills/django-perf-review/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/django-perf-review/SKILL.md) | candidate-source | Query scaling, bounded result sets, plans and bulk writes |
| [`skills/doc-coauthoring/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/doc-coauthoring/SKILL.md) | excluded | Document co-authoring methodology, not code defect evidence |
| [`skills/document-api-endpoint/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/document-api-endpoint/SKILL.md) | candidate-source | Response-contract drift and partial legacy API path migration |
| [`skills/find-bugs/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/find-bugs/SKILL.md) | context-only | General investigation checklist; findings grounded in specialized sources instead |
| [`skills/gh-review-requests/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/gh-review-requests/SKILL.md) | excluded | Personal notification listing helper |
| [`skills/gha-security-review/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/gha-security-review/SKILL.md) | candidate-source | Concrete fork/privilege, injection, runner, artifact and supply-chain risks |
| [`skills/iterate-pr/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/iterate-pr/SKILL.md) | context-only | PR verification process, not itself an inspectable failure condition |
| [`skills/pr-link-issue/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/pr-link-issue/SKILL.md) | excluded | Issue/PR linking administrative operation |
| [`skills/pr-screenshots/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/pr-screenshots/SKILL.md) | excluded | Screenshot capture and reviewer evidence workflow |
| [`skills/pr-writer/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/pr-writer/SKILL.md) | excluded | PR copy workflow rather than a runtime defect |
| [`skills/presentation-creator/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/presentation-creator/SKILL.md) | excluded | Sentry slide production process |
| [`skills/prompt-optimizer/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/prompt-optimizer/SKILL.md) | context-only | Prompt improvement/eval workflow; no separate high-confidence code failure selected |
| [`skills/secret-serialization/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/secret-serialization/SKILL.md) | candidate-source | Traced credential paths through object serialization into telemetry |
| [`skills/security-model/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/security-model/SKILL.md) | context-only | Threat-boundary authoring context; a missing file alone is not a code defect |
| [`skills/security-review/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/security-review/SKILL.md) | candidate-source | Audit event emission and diagnostic/credential risk, with license caveat |
| [`skills/skill-scanner/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/skill-scanner/SKILL.md) | candidate-source | Overprivileged executable agent skills and untrusted instructions |
| [`skills/skill-writer/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/skill-writer/SKILL.md) | context-only | Agent skill authoring workflow; avoid duplicating generic agent documentation advice |
| [`skills/sred-project-organizer/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/sred-project-organizer/SKILL.md) | excluded | Company accounting documentation workflow |
| [`skills/sred-work-summary/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/sred-work-summary/SKILL.md) | excluded | Internal work-summary administration |
| [`skills/triage-frontend-issues/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/triage-frontend-issues/SKILL.md) | candidate-source | Evidence-controlled suppression of error events; skip ambiguous findings |
| [`skills/typing-exclusion-worker/SKILL.md`](https://github.com/getsentry/skills/blob/a582c51ee29d0f35e6ac321340796f77d43da733/skills/typing-exclusion-worker/SKILL.md) | context-only | Mypy debt cleanup workflow; no new independent failure selected |

## Additional files accounted for

The pinned tree also includes optional `SPEC.md`, `SOURCES.md`, `references/`, `scripts/`, `evals/`, `agents/`, and marketplace files; they are support/implementation assets, not additional canonical `SKILL.md` entries. Relevant inspected references are enumerated above. No SKILL.md in another directory was found in the recursive tree.

## Integration review boundary

All 31 upstream canonical SKILL.md entrypoints were screened; 18 relevant reference files were inspected, with further linked references and scripts not exhaustively covered. The analyzed pinned SHA and observed completion-time main HEAD both equal `a582c51ee29d0f35e6ac321340796f77d43da733`. The sequential integration review matched the 20 extracted candidates against the merged GitHub integration corpus but did not inspect unmerged child PRs or the PostgreSQL catalog.
