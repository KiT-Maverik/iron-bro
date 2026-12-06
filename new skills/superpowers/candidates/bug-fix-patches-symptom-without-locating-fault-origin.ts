import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "bug-fix-patches-symptom-without-locating-fault-origin",
  "name": "Bug Fix Patches Symptom Without Locating Fault Origin",
  "summary": "A fix handles a downstream failure message or malformed value without identifying the upstream source that introduced it, leaving other paths affected.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "cross-cutting"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A stack trace may point to the component where bad data is consumed, not where it was created. Adding a catch, fallback, retry, or local guard can silence one failing path while the same corruption continues elsewhere. This is especially likely across API, service, database, job, and agent-tool boundaries. An edge guard is sometimes useful, but it must not substitute for diagnosis when an upstream invariant is broken.",
  "consequences": "The original defect can resurface in other code paths, silently corrupt state, or turn a visible error into a plausible but wrong result. Repeated local patches increase complexity and hide the sequence needed to reproduce the original issue.",
  "detection": "For a recent bug-fix diff or recurring error, identify the observable failure and the consumed bad value. Trace the value backward through callers, transformations, configuration, and component boundaries; inspect recent changes and compare a working flow. Determine whether the patch changes its producer or only suppresses its manifestation. Reproduce the original input, and identify at least one path that bypasses the proposed patch before labeling this an issue.",
  "recommendations": "Tracing the earliest demonstrably faulty assumption or transformation may reveal a more durable correction than additional local guards. Boundary validation and temporary containment can still be valuable when they enforce a legitimate trust contract or mitigate an unavailable upstream fix; regression coverage should reflect the actual failure and affected paths.",
  "exceptions": "A local containment fix is appropriate when the origin is an uncontrollable external dependency, upstream fix is unavailable, or emergency mitigation is explicitly temporary and tracked. A downstream guard that enforces a documented trust boundary may be the correct source-level fix.",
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
    "skills/systematic-debugging/root-cause-tracing.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
