import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "nonboolean-falsy-expression-leaks-into-jsx",
  "name": "Nonboolean Falsy Expression Leaks Into JSX",
  "summary": "A JSX && condition evaluates to a renderable falsy value such as zero rather than a boolean, producing unintended output in React or a raw-text render failure in React Native.",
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
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "The JavaScript && operator returns its left operand when falsy. A numeric count of 0 can reach React's renderer as text rather than suppressing the child. In React Native, an unwrapped text value reaching a View-like host may also violate its text-hosting contract; the precise behavior depends on value, renderer and surrounding host.",
  "consequences": "Web users can see stray zeroes; React Native screens can throw render-time exceptions on empty values in disallowed containers.",
  "detection": "Inspect JSX {expression && <Element/>} patterns where expression is typed or inferred as number, string or another nonboolean. Exercise zero, empty string and NaN with the actual web/native renderer. Verify whether the value is rendered, ignored or throws, and rule out deliberately displayed zero values and conditions that are already coerced to boolean.",
  "recommendations": "Use an explicit boolean predicate (count > 0, Boolean(name)) or a ternary returning null; add boundary-value regression tests. Keep zero visible when it is intended content.",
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
