import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

/** Draft source bibliography: canonical version-pinned SKILL.md URLs; NOT imported. */
export const vercelPublicationSeeds = [
  {
    "slug": "vercel-agent-skill-composition-patterns",
    "type": "article",
    "title": "Vercel Agent Skills — Composition Patterns",
    "url": "https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/composition-patterns/SKILL.md"
  },
  {
    "slug": "vercel-agent-skill-react-best-practices",
    "type": "article",
    "title": "Vercel Agent Skills — React Best Practices",
    "url": "https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-best-practices/SKILL.md"
  },
  {
    "slug": "vercel-agent-skill-react-native-skills",
    "type": "article",
    "title": "Vercel Agent Skills — React Native Skills",
    "url": "https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-native-skills/SKILL.md"
  },
  {
    "slug": "vercel-agent-skill-react-view-transitions",
    "type": "article",
    "title": "Vercel Agent Skills — React View Transitions",
    "url": "https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/react-view-transitions/SKILL.md"
  },
  {
    "slug": "vercel-agent-skill-vercel-cli-with-tokens",
    "type": "article",
    "title": "Vercel Agent Skills — Vercel Cli With Tokens",
    "url": "https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/vercel-cli-with-tokens/SKILL.md"
  },
  {
    "slug": "vercel-agent-skill-vercel-optimize",
    "type": "article",
    "title": "Vercel Agent Skills — Vercel Optimize",
    "url": "https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/vercel-optimize/SKILL.md"
  },
  {
    "slug": "vercel-agent-skill-web-design-guidelines",
    "type": "article",
    "title": "Vercel Agent Skills — Web Design Guidelines",
    "url": "https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines/SKILL.md"
  }
] as const satisfies readonly PublicationSeed[];
