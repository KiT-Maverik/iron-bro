import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "stripe-api-keys-exposed-to-untrusted-code",
  "name": "Stripe Secret or Restricted API Keys Exposed in Source or Client Code",
  "category": "SEC",
  "areas": [
    "backend",
    "frontend",
    "repository"
  ],
  "summary": "Stripe live or restricted credentials are embedded in a committed file, browser bundle, mobile application, log, or response accessible beyond the trusted server.",
  "problem": "Stripe secret sk_ and restricted rk_ credentials authorize API operations with different permission scopes. Source code and committed environment files are copied into repositories and build artifacts; browser or mobile bundles can be inspected by end users. Even a key that looks like a test value can later be replaced with a live one by a deployment path. A publishable pk_ key is a different credential and must not be treated as a secret.",
  "consequences": "An exposed live credential can allow unauthorized requests, access to customer or payment records, or financial operations within its permission scope. Logs or history can retain a leaked key after the current code is cleaned.",
  "detection": "Inspect source files, committed env files, configuration, CI definitions, rendered pages, frontend bundles, logging/error serialization, and git history for Stripe secret/restricted key prefixes and secret variable interpolation. Trace whether each value can leave the backend trust boundary. Distinguish intentionally public publishable keys and redacted examples from usable secrets; do not print any discovered secret in findings.",
  "remediation": "Remove secrets from accessible artifacts, move them to a platform secret manager or backend-only configuration, and ensure only authorized server code can retrieve them. Rotate any exposed live key and inspect request logs for suspicious activity; remove known copies from logs and consider history remediation where necessary. Add secret scanning and a safe integration test that confirms frontend bundles and error responses do not contain private key material.",
  "exceptions": "Publishable pk_ keys are intended for clients. Server-side environment injection of secrets is acceptable when the deployment keeps values confidential; a literal placeholder in documentation is not proof of exposure.",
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
