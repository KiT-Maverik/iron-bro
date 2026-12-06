import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "dpop-private-key-exportable-in-client-code",
  "name": "DPoP Private Key Exportable in Client Code",
  "summary": "A client implementation of proof-of-possession OAuth tokens generates or stores the DPoP private key in exportable form or exposes its private JWK fields.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "frontend",
    "api"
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
  "problem": "The security of a sender-constrained refresh token depends on possession of the associated private key. Generating WebCrypto keys with `extractable: true`, serializing the private `d` parameter, or storing raw private material in application state weakens that boundary.",
  "consequences": "Injected scripts, compromised extensions or accidental logs may copy the key and enable replay from another environment where the provider accepts a stolen token and key together.",
  "detection": "Inspect DPoP key generation/import, key persistence, JWK export helpers, debug logs and token-refresh code. Verify the private CryptoKey is non-extractable and that outbound proof headers contain only public JWK coordinates. Check whether the deployment even uses sender-constrained tokens before reporting.",
  "remediation": "Generate or import a non-extractable private key within an appropriate cryptographic boundary, export only the public key fields required by the protocol and remove private-key serialization. Select persistence compatible with the runtime, rotate exposed keys and refresh tokens when compromise is plausible, and test proof signing without private-key export.",
  "exceptions": "For server-side clients with an audited protected key store or HSM, the exact WebCrypto `extractable` property may not apply. A public key is intended to be exportable; do not confuse it with a private key.",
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
