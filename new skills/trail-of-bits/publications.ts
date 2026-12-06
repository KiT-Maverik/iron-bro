import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Candidate-only publication records, never automatically imported. */
export const trailOfBitsPublicationSeeds = [
  {
    "slug": "trail-of-bits-skill-agentic",
    "type": "article",
    "title": "Trail of Bits Skills — agentic",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-sharp",
    "type": "article",
    "title": "Trail of Bits Skills — sharp",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/sharp-edges/skills/sharp-edges/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-timing",
    "type": "article",
    "title": "Trail of Bits Skills — timing",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/constant-time-analysis/skills/constant-time-analysis/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-zeroize",
    "type": "article",
    "title": "Trail of Bits Skills — zeroize",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/zeroize-audit/skills/zeroize-audit/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-supply",
    "type": "article",
    "title": "Trail of Bits Skills — supply",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/supply-chain-risk-auditor/skills/supply-chain-risk-auditor/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-patch",
    "type": "article",
    "title": "Trail of Bits Skills — patch",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/post-patch-validation/skills/post-patch-validation/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-algo",
    "type": "article",
    "title": "Trail of Bits Skills — algo",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/algorand-vulnerability-scanner/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-solana",
    "type": "article",
    "title": "Trail of Bits Skills — solana",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/solana-vulnerability-scanner/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-cairo",
    "type": "article",
    "title": "Trail of Bits Skills — cairo",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/cairo-vulnerability-scanner/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-cosmos",
    "type": "article",
    "title": "Trail of Bits Skills — cosmos",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/cosmos-vulnerability-scanner/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-substrate",
    "type": "article",
    "title": "Trail of Bits Skills — substrate",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/substrate-vulnerability-scanner/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-ton",
    "type": "article",
    "title": "Trail of Bits Skills — ton",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/ton-vulnerability-scanner/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-token",
    "type": "article",
    "title": "Trail of Bits Skills — token",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/building-secure-contracts/skills/token-integration-analyzer/SKILL.md"
  },
  {
    "slug": "trail-of-bits-skill-fuzz",
    "type": "article",
    "title": "Trail of Bits Skills — fuzz",
    "url": "https://github.com/trailofbits/skills/blob/149d7b21f4067765b82e67029730b42d228ef4b4/plugins/testing-handbook-skills/skills/harness-writing/SKILL.md"
  }
] as const satisfies readonly PublicationSeed[];
