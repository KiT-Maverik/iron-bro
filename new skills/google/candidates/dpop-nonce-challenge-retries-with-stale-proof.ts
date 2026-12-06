import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "dpop-nonce-challenge-retries-with-stale-proof",
  "name": "DPoP Nonce Challenge Retried with a Stale Proof",
  "summary": "An OAuth DPoP token flow retries a nonce challenge with an unchanged proof or enters an unbounded retry loop.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "api",
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "javascript",
    "typescript"
  ],
  "frameworks": [],
  "runtimes": [
    "browser",
    "nodejs"
  ],
  "ecosystems": [],
  "tools": [
    "webcrypto"
  ],
  "agentEnvironments": [],
  "problem": "A token endpoint may return a `use_dpop_nonce` error and a `DPoP-Nonce` value. Repeating the original proof without incorporating the nonce and signing a fresh JWT cannot satisfy the challenge; unbounded retry logic amplifies the failure.",
  "consequences": "Valid authorization-code exchanges or refreshes can fail repeatedly, creating login outages, excessive token traffic or misleading authentication alerts.",
  "detection": "Inspect token request and retry handlers for parsing the challenge body and `DPoP-Nonce` response header, deriving `htu`/`htm` correctly, regenerating a proof and bounding retries. Reproduce one nonce challenge using a controlled server/test fixture and verify that exactly the intended retry occurs.",
  "remediation": "On the specific nonce challenge, read the supplied nonce, build and sign a new DPoP proof with the current request method and normalized URI, and retry once with explicit error handling if it fails again. Keep initial authorization-code and refresh workflows separate where required; test missing/malformed nonce responses and prevent retry storms.",
  "exceptions": "Ordinary bearer OAuth flows or DPoP providers that do not issue nonce challenges are outside scope. A fresh retry can still fail for expired credentials or a mismatched key; diagnose that independently.",
  "supportingPublications": [
    "google-skills-dpop-adoption"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/identity/dpop-adoption/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
