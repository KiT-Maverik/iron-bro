import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "statefulset-counted-ready-without-readiness-probes",
  "name": "StatefulSet Counted Ready Without Readiness Probes",
  "summary": "A PDB-protected StatefulSet has containers with no readiness probes even though initialization or recovery takes time after start.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "infrastructure"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "kubernetes",
    "kubectl"
  ],
  "agentEnvironments": [],
  "problem": "Without a readiness probe, a started container can be considered Ready before the application can serve requests or participate in replication. A PDB using Pod readiness may count a replacement as healthy too early, allowing another voluntary eviction.",
  "consequences": "During node maintenance, healthy replicas can be drained while nominally Ready replacements are still initializing, reducing effective capacity or breaking quorum despite the presence of a PDB.",
  "detection": "Read the live StatefulSet template, per-container `readinessProbe`, covering PDB selectors and Pod conditions. Correlate startup/recovery durations with rollout and eviction timing. Check whether a probe actually tests the application's readiness rather than merely whether a TCP port accepts connections.",
  "remediation": "Add a readiness probe aligned with application semantics (for example, completed initialization and ability to serve). Tune initial delays, thresholds or startup probes for legitimate slow starts, and test a rollout under safe conditions. Confirm Pods become Ready only when usable and that the PDB counts the correct healthy replicas.",
  "exceptions": "If the process is genuinely ready as soon as it starts and that invariant is demonstrated, a dedicated probe may add no value. Workloads without a matching PDB need the budget problem assessed separately; a pre-existing effective readiness signal can be equivalent.",
  "supportingPublications": [
    "google-skills-gke-statefulset-without-probes"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/gke-statefulset-without-probes/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
