import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "gesture-animation-triggers-react-renders-every-frame",
  "name": "Gesture Animation Triggers React Renders Every Frame",
  "summary": "A continuous gesture or scroll handler routes every position update through React state or repeated JS-runtime callbacks instead of animation-thread state.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "mobile",
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "react-native-reanimated"
  ],
  "agentEnvironments": [],
  "problem": "Reanimated shared values and styles can update visual properties without re-rendering the component tree. Calling setState or scheduling an RN-runtime function for every 60–120Hz update forces extra JavaScript work on each frame and competes with user interaction and network processing.",
  "consequences": "On slower devices, dragging, scrolling and animation can stutter while unrelated React components re-render unnecessarily.",
  "detection": "Inspect onUpdate, onScroll, gesture callbacks and React state writes, then profile renders and frame pacing on a release build. Verify that callbacks truly fire per frame and cause work; a single state update at gesture completion is not this defect.",
  "remediation": "Keep continuous motion in shared values and useAnimatedStyle or native-driven animations. Send only semantic threshold changes or final commits to React state, and profile the same gesture on a low-end supported device after changing it.",
  "exceptions": "Discrete onPress/onEnd updates and small infrequent interactions are legitimate React state updates. An animation that is already smooth and bounded without per-frame JS work need not be rewritten.",
  "supportingPublications": [
    "expo-skill-animation"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-animation/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-animation/RECIPES.md"
  ]
} as const;

export default candidate;
