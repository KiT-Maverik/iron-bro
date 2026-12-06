import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "react-updates-rerender-unrelated-subtrees",
  "name": "High-Frequency React Updates Re-render Unrelated UI",
  "summary": "Frequent state updates, including per-frame native gesture callbacks, trigger expensive React renders outside the state consumer and measurably delay interactions.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "frontend",
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [
    "javascript",
    "typescript"
  ],
  "frameworks": [
    "react",
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Broad context, unnecessary lifted state or unstable props can cause expensive unrelated React commits. In React Native, sending every Reanimated gesture/scroll frame into React setState or repeated JS-runtime callbacks likewise competes with input and animations. The problem is measured excessive work, not ordinary cheap rerendering.",
  "consequences": "On slower browsers or native devices, rerenders can delay typing and taps, drain battery or cause gesture and scroll stutter as JS work competes with frame processing.",
  "detection": "Profile commit duration, triggering state and unrelated components in a production-like build. For native paths inspect onUpdate/onScroll, worklet-to-JS callbacks and per-frame setState while measuring frames on a supported release device. Distinguish legitimate discrete updates and negligible work.",
  "recommendations": "Where profiling supports it, co-locate state, narrow provider subscriptions and stabilize expensive props. Keep continuous native motion in animation-thread shared values or animated styles where appropriate, and send only semantic or final updates into React. Recheck interaction latency and correctness.",
  "exceptions": "Infrequent, inexpensive or intentionally coordinated renders are valid; a discrete onPress/onEnd update or already smooth animation does not justify optimization.",
  "supportingPublications": [
    "addy-osmani-agent-skill-performance-optimization",
    "addy-osmani-agent-skill-frontend-ui-engineering",
    "expo-skill-animation"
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
