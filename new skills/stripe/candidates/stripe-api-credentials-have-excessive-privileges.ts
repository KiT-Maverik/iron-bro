import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "stripe-api-credentials-have-excessive-privileges",
  "name": "Stripe API Keys Have Unnecessary Account-Wide Permissions",
  "category": "SEC",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "summary": "A production component uses a broadly privileged Stripe secret key where narrowly scoped credentials would support its actual API calls.",
  "problem": "An integration may use an unrestricted account secret in a webhook processor, analytics job, or third-party integration that only reads a small set of resources. This makes the privileges of the credential larger than the component's required access. Scope decisions must be based on actual API requests, not on a key prefix alone.",
  "consequences": "If that component or its logs are compromised, an attacker can exercise unrelated Stripe permissions. Shared credentials also complicate rotation and incident containment.",
  "detection": "Inventory which services and external partners hold each Stripe credential. Compare actual endpoints in code and Stripe request logs with the configured restricted-key permissions and any IP access policies. Verify that requested permissions are needed for normal operations, background jobs, and recovery paths; account-level administration performed by a separately secured operator may be legitimate.",
  "remediation": "Create separate restricted API keys for distinct workloads with the least privileges shown by their request history. Test the permissions in a sandbox, observing 403 responses for missing legitimate operations, then roll out live equivalents and rotate or expire the old broad key. Confirm each workload succeeds while unrelated APIs are denied.",
  "exceptions": "A full account secret may be necessary for a narrowly controlled workflow unsupported by restricted keys; do not treat it as automatically exploitable if protected and its scope is justified.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-stripe-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/stripe-best-practices/SKILL.md",
    "skills/stripe-best-practices/references/security.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
