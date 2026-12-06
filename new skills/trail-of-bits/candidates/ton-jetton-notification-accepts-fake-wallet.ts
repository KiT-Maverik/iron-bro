import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "ton-jetton-notification-accepts-fake-wallet",
  "name": "TON Jetton Notification Accepts a Fake Wallet",
  "summary": "A TON recipient credits a jetton transfer_notification without authenticating the sending jetton wallet.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend"
  ],
  "architectureStyles": [],
  "languages": [
    "func"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Any contract can send a structurally matching opcode and payload; the declared transfer amount alone does not prove a jetton was delivered. Where the recipient trusts the message sender or payload without validating the expected wallet from the supported master, accounting crosses an unauthenticated token boundary.",
  "consequences": "A forged message may credit balances or release products without receiving token value if no other settlement check prevents it.",
  "detection": "Inspect recv_internal notification branches, envelope sender and known jetton masters. Derive/verify the expected wallet and test a forged notification from another contract, observing whether any state or asset balance is credited.",
  "recommendations": "Validate the real message sender against the trusted jetton wallet for the supported master and reconcile deposit state. Add wrong-wallet and wrong-master negative tests.",
  "exceptions": "Logging a message without granting credit is harmless; separate independently proven balance reconciliation may eliminate this path.",
  "supportingPublications": [
    "trail-of-bits-skill-ton"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/building-secure-contracts/skills/ton-vulnerability-scanner/SKILL.md",
    "plugins/building-secure-contracts/skills/ton-vulnerability-scanner/resources/VULNERABILITY_PATTERNS.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
