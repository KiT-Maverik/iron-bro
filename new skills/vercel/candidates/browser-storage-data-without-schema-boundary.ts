import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "browser-storage-data-without-schema-boundary",
  "name": "Persisted Browser Data Consumed Without Schema Validation",
  "summary": "A browser-stored payload is read as the current application data model despite version changes or malformed values, allowing incompatible persisted state to reach rendering or business logic.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Values in localStorage or sessionStorage outlive deployments and may have been written by an older release. Blind JSON.parse plus a TypeScript cast does not validate runtime data: a former field can disappear, change type, or acquire a new meaning. Treat the read boundary as untrusted input, rather than assuming the data has the schema of the current build.",
  "consequences": "A returning user can see incorrect preferences, component exceptions or unintended actions after an upgrade, even when new installations work. An unchecked conversion can silently choose the wrong branch rather than failing visibly.",
  "detection": "Identify persisted keys and all readers, starting with startup, authentication-adjacent preferences and settings. Compare the current runtime assumptions against actual payloads from supported older releases. Seed a test browser with an old payload, missing fields and malformed JSON; reload and trace what reaches the consumer. Confirm a present version tag or validator really rejects or migrates incompatible values before reporting.",
  "recommendations": "At the storage-read boundary, parse and validate the expected shape and relevant semantic constraints, with a known default on invalid data. For evolving schemas, version the key or payload and implement explicit supported migrations; migrate once before consumers read it. Test upgrade, downgrade or rollback as applicable, plus corrupted data and first-run behavior. Keep storage availability errors as a distinct failure mode.",
  "exceptions": "A disposable primitive has a stable contract and already undergoes suitable runtime validation; not every fixed-format flag needs a migration framework.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/client-localstorage-schema.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
