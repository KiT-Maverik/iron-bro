import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "security-fix-tested-only-against-original-payload",
  "name": "Security Fix Tested Only Against Original Payload",
  "summary": "A security patch is accepted after blocking one reported input without testing other reachable manifestations of the root cause.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests",
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A fix may special-case one payload, leave sibling handlers or alternate encoding paths exposed, or break legitimate use. Passing one exploit reproducer proves only that case. A meaningful patch review compares vulnerable and patched revisions with root-cause variants and behavior-preservation tests.",
  "consequences": "Attackers may reach the same flaw through a remaining path, or legitimate consumers may encounter a new regression. Impact depends on reachability of the untested paths.",
  "detection": "Pin the vulnerable and patched revisions, reproduce the original defect, identify the root cause and enumerate related callers, boundary inputs and cleanup branches. Run original and independent variant checks against both versions, plus benign and regression tests; distinguish assertion failures from build or harness errors.",
  "recommendations": "Repair the shared cause rather than filtering only the sample payload, add targeted variant regression tests and verify behavior preservation. Record exact revisions, commands and gaps instead of declaring a universal proof.",
  "exceptions": "For a demonstrably single-entry defect with exhaustive reasoning, a second variant may be inapplicable; document the evidence. Missing tools should be reported as gaps, not assumed pass or fail.",
  "supportingPublications": [
    "trail-of-bits-skill-patch"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/post-patch-validation/skills/post-patch-validation/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
