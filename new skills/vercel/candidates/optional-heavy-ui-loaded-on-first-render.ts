import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "optional-heavy-ui-loaded-on-first-render",
  "name": "Optional Heavy UI Loaded on First Render",
  "summary": "A large editor, chart, map, or modal dependency is bundled into an initial view despite not being needed until a later user action.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react",
    "nextjs"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Unconditional imports place noncritical code on the route's first-load JavaScript path. On constrained devices or networks, bytes, evaluation, and hydration can delay useful interactions before the heavy feature is opened.",
  "consequences": "The first screen may load or respond later, increasing input delay and transferred code. Excessive splitting can conversely make the actual main interaction feel slower.",
  "detection": "Inspect entry chunks and first-render component tree with a production bundle analyzer and network waterfall. Confirm the feature is initially hidden/rarely used, that its dependency contributes meaningful bytes or main-thread time, and that it is safe to load later.",
  "recommendations": "Move truly optional UI behind route-level or component-level dynamic imports, preserve a functional loading state, and prefetch on strong intent such as focus where appropriate. Verify first-load and first-activation performance and SSR constraints.",
  "exceptions": "The feature is core above-the-fold content, benefits from SSR, has tiny payload, or on-demand loading would materially worsen the primary task.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/bundle-dynamic-imports.md",
    "skills/react-best-practices/rules/bundle-conditional.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
