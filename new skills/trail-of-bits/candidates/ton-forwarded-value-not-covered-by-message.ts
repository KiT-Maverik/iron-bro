import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "ton-forwarded-value-not-covered-by-message",
  "name": "TON Forwarded Value Is Not Covered by Incoming Message",
  "summary": "A TON handler sends caller-selected forward TON amounts from the contract reserve instead of requiring adequate incoming value.",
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
  "problem": "A forward_ton_amount field may be untrusted. Without checking msg_value, execution fees, required reserve and message send mode, a handler can unintentionally use its existing TON balance to satisfy an outgoing transfer.",
  "consequences": "Repeated calls can deplete operational reserves or transfer unintended funds if untrusted requests reach this path.",
  "detection": "Trace parsed amounts, msg_value, gas/forward fees, send_raw_message modes and before/after contract balances. Test oversized forward requests in an emulator to confirm whether own funds are spent.",
  "recommendations": "Cap forwarding to the caller-funded amount net of fees and reserves or establish an explicitly authorized subsidy budget; add boundary-value and balance-invariant tests.",
  "exceptions": "Deliberate funded subsidy or forwarding fully paid by msg_value is valid. Not every use of reserves implies abuse.",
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
