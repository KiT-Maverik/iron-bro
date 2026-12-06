import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Candidate-only publication records, never automatically imported. */
export const trailOfBitsPublicationSeeds = [
  {
    "slug": "trail-of-bits-skill-agentic",
    "type": "article",
    "title": "Trail of Bits Skills — Agentic Actions Auditor",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-sharp",
    "type": "article",
    "title": "Trail of Bits Skills — Sharp Edges",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/sharp-edges/skills/sharp-edges/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-timing",
    "type": "article",
    "title": "Trail of Bits Skills — Constant Time Analysis",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/constant-time-analysis/skills/constant-time-analysis/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-zeroize",
    "type": "article",
    "title": "Trail of Bits Skills — Zeroize Audit",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/zeroize-audit/skills/zeroize-audit/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-supply",
    "type": "article",
    "title": "Trail of Bits Skills — Supply Chain Risk Auditor",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-patch",
    "type": "article",
    "title": "Trail of Bits Skills — Post-Patch Validation",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/post-patch-validation/skills/post-patch-validation/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-algo",
    "type": "article",
    "title": "Trail of Bits Skills — Algorand Vulnerability Scanner",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-solana",
    "type": "article",
    "title": "Trail of Bits Skills — Solana Vulnerability Scanner",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/solana-vulnerability-scanner/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-cairo",
    "type": "article",
    "title": "Trail of Bits Skills — Cairo Vulnerability Scanner",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/cairo-vulnerability-scanner/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-cosmos",
    "type": "article",
    "title": "Trail of Bits Skills — Cosmos Vulnerability Scanner",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/cosmos-vulnerability-scanner/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-substrate",
    "type": "article",
    "title": "Trail of Bits Skills — Substrate Vulnerability Scanner",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/substrate-vulnerability-scanner/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-ton",
    "type": "article",
    "title": "Trail of Bits Skills — TON Vulnerability Scanner",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/ton-vulnerability-scanner/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-token",
    "type": "article",
    "title": "Trail of Bits Skills — Token Integration Analyzer",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/token-integration-analyzer/SKILL.md",
    "publisher": "Trail of Bits"
  },
  {
    "slug": "trail-of-bits-skill-fuzz",
    "type": "article",
    "title": "Trail of Bits Skills — Harness Writing",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/testing-handbook-skills/skills/harness-writing/SKILL.md",
    "publisher": "Trail of Bits"
  }
] as const satisfies readonly PublicationSeed[];
