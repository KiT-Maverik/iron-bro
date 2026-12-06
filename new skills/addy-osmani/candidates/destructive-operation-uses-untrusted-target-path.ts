import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "destructive-operation-uses-untrusted-target-path",
  "name": "Destructive File Operation Uses an Untrusted Derived Path",
  "summary": "Delete, move or overwrite logic uses a path derived from external or process-written data without constraining its authorized filesystem target.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "tooling"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "File names from manifests, tool results, user input or generated metadata may contain traversal, absolute paths or symlink escapes. Trusting a path because it arrived in a local-looking JSON file ignores who originally controlled the value.",
  "consequences": "A cleanup or import script can delete unrelated project files, overwrite secrets or escape the allowed workspace. Agent automation can magnify the impact by running such operations unattended.",
  "detection": "Trace the full origin of paths used by rm, unlink, rename and writes. Test traversal, absolute path, symlink and time-of-check/time-of-use scenarios using a disposable fixture. Check canonical-root verification and dry-run preview. Exclude fixed literals not influenced by external data. Also inspect missing or empty destination parameters that silently resolve to cwd or a default checkout, even without malicious external text; verify the absolute destination before a mutating git, write or deletion command.",
  "recommendations": "Define allowed roots and target types, canonicalize and validate targets with symlink/race awareness, avoid shell interpolation, and require explicit scope for destructive operations. Test allowed and forbidden fixtures without putting real data at risk.",
  "exceptions": "Admin utilities may intentionally operate on arbitrary paths after explicit authorization; the allowed root can be broader but it must still be enforced. Read-only path handling is a different risk.",
  "supportingPublications": ["addy-osmani-agent-skill-security-and-hardening", "superpowers-skill-systematic-debugging"],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/security-and-hardening/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
