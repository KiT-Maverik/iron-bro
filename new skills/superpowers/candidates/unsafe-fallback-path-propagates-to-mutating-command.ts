import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "unsafe-fallback-path-propagates-to-mutating-command",
  "name": "Unsafe Fallback Path Propagates to Mutating Command",
  "summary": "An unset or invalid working-directory value is silently resolved to a default path before a filesystem- or repository-mutating operation.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "tooling",
    "tests",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Empty paths, implicit current-working-directory fallback, unchecked traversal, or invalid temp-directory initialization can direct git init, deletion, writes, or workspace setup to a source checkout instead of the intended isolated directory. The cited debugging case traces an empty directory value from test setup through session initialization to a git command operating in the process directory. The general problem is failing to enforce an explicit destination invariant at a destructive boundary.",
  "consequences": "Commands may create or modify repositories, temporary files, or build outputs in unintended locations; tests can pollute the checkout and make later results order-dependent. For cleanup operations the impact can include deletion or overwriting of unrelated files.",
  "detection": "Inspect wrappers around filesystem writes, shell commands, git operations, test workspace creation, and their path parameters. Trace defaults and initialization through every caller, especially empty strings, undefined, relative paths, and symlinks. Reproduce with a harmless dry-run/fake command or isolated temp directory, capturing the resolved absolute path. Flag only when an invalid/missing input can actually reach an unintended mutating target; do not treat all relative paths as unsafe.",
  "remediation": "Reject empty or absent destinations at the earliest public boundary and revalidate normalized destinations immediately before destructive operations. Where appropriate, require an explicit root allowlist or verified temp/worktree containment and avoid unsafe prefix-only comparisons that confuse sibling paths. Add tests for missing, relative, traversal, and symlink cases as applicable, then confirm no write occurs outside the permitted root.",
  "exceptions": "A documented CLI that intentionally defaults to cwd may do so when the operation is non-destructive or the caller confirms the target. Relative paths are legitimate when resolved against an explicitly controlled base; redundant validation may be unnecessary behind a single well-tested trusted boundary.",
  "supportingPublications": [
    "superpowers-skill-systematic-debugging"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/systematic-debugging/SKILL.md",
    "skills/systematic-debugging/root-cause-tracing.md",
    "skills/systematic-debugging/defense-in-depth.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
