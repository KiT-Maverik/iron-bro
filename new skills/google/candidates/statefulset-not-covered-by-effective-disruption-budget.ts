import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "statefulset-not-covered-by-effective-disruption-budget",
  "name": "StatefulSet Not Covered by an Effective Disruption Budget",
  "summary": "A multi-replica, availability-sensitive StatefulSet lacks a PodDisruptionBudget whose selector actually matches its Pods.",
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
  "problem": "StatefulSet replicas may be evicted during voluntary drains and node upgrades. A PDB with an incorrect namespace or selector does not constrain those evictions; merely finding a PDB object with a similar name is insufficient.",
  "consequences": "Multiple replicas can become unavailable together, dropping a quorum-based service below quorum or interrupting serving traffic during maintenance.",
  "detection": "Inspect live StatefulSet replicas, `.spec.selector`, Pod labels, all PDB selectors in the namespace, and the PDB's `status.disruptionsAllowed`. Determine whether a matching PDB covers the target Pods and whether the application's quorum or minimum-availability requirements justify one. Account for overlapping selectors and existing zero-disruption PDBs.",
  "remediation": "Define a PDB that selects the intended Pods with `minAvailable` or `maxUnavailable` consistent with quorum and planned maintenance. Test selectors against live Pods and inspect disruptions allowed, then validate the drain/upgrade procedure in a safe environment. Also ensure the workload has meaningful readiness checks.",
  "exceptions": "A single-replica or scaled-to-zero StatefulSet may intentionally accept maintenance downtime. A correctly selected PDB already in place, or an agreed alternative availability strategy, is not this problem; a zero-disruption PDB blocking maintenance is a different failure mode.",
  "supportingPublications": [
    "google-skills-gke-unprotected-statefulset"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/gke-unprotected-statefulset/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
