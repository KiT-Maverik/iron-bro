import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "react-updates-rerender-unrelated-subtrees",
  "name": "React State Changes Re-render Unrelated UI",
  "summary": "High-frequency state updates repeatedly render expensive components unrelated to the changed state, causing measured interaction lag.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "javascript",
    "typescript"
  ],
  "frameworks": [
    "react"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Broad context providers, unnecessary lifted state, unstable object props or expensive render-time calculations can cause React commits across unrelated subtrees. Not every rerender is a defect; meaningful wasted work must be established with profiling.",
  "consequences": "Main-thread work can delay typing and click response, drain battery and degrade responsiveness on constrained devices. Untargeted memoization can add complexity without lowering cost.",
  "detection": "Reproduce a slow interaction in a production-like build. Use the React Profiler and browser trace to identify commit duration, the triggering state and unaffected subtrees being recomputed. Separate StrictMode dev-only behavior from real performance cost.",
  "recommendations": "Co-locate state with consumers, split overly broad contexts and stabilize expensive calculations or props only where the trace supports it. Protect behavior with tests and remeasure rendering time and user-visible interaction latency.",
  "exceptions": "Cheap rerenders are often simpler than complex memoization. Suspense, batching or concurrent scheduling may make apparent rerenders harmless; require a measured performance problem.",
  "supportingPublications": [
    "addy-osmani-agent-skill-performance-optimization",
    "addy-osmani-agent-skill-frontend-ui-engineering"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/performance-optimization/SKILL.md",
    "skills/frontend-ui-engineering/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
