import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "nonboolean-falsy-expression-leaks-into-jsx",
  "name": "Nonboolean Falsy Expression Leaks Into JSX",
  "summary": "Using a number or string directly as the left operand of JSX && can render 0 or an empty text node instead of rendering nothing, with harsher failures in React Native containers.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "frontend",
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react",
    "react-native"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "JavaScript && returns its falsy operand, not a boolean. React can render zero as visible text, while React Native may reject a raw string outside Text. Common count and name conditionals therefore behave differently from an intended condition-only expression.",
  "consequences": "Web users can see stray zeroes; React Native screens can throw render-time exceptions on empty values in disallowed containers.",
  "detection": "Find JSX logical-AND expressions where the left expression can be numeric or a string. Test zero, NaN and empty string inputs in the actual renderer and inspect whether content or exceptions appear.",
  "remediation": "Use an explicit boolean predicate (count > 0, Boolean(name)) or a ternary returning null; add boundary-value regression tests. Keep zero visible when it is intended content.",
  "exceptions": "The operand is statically boolean or deliberately renders a numeric/string fallback; && with a boolean condition is valid.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices",
    "vercel-agent-skill-react-native-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/rendering-conditional-render.md",
    "skills/react-native-skills/rules/rendering-no-falsy-and.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
