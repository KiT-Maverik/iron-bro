import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "native-interactive-control-lacks-accessible-name-or-state",
  "name": "Native Interactive Control Lacks an Accessible Name or State",
  "summary": "A custom mobile control cannot convey its purpose or current disabled, busy or selected state to assistive technology.",
  "source": "ai",
  "category": "ALY",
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
  "tools": [],
  "agentEnvironments": [],
  "problem": "Icon-only buttons, custom Pressable primitives or buttons whose label is replaced by a spinner may have no spoken name or may advertise themselves as actionable while disabled. React Native does not infer all semantics from a custom visual composition.",
  "consequences": "Screen-reader users may be unable to find the correct action, distinguish active options or understand why a submit control no longer responds.",
  "detection": "Inspect custom Pressable, touchables, icons and loading-state variants for accessibilityRole, accessibilityLabel and accessibilityState or equivalent native semantics. Test VoiceOver and TalkBack focus/announcement before and during loading and disabled states. Do not report a visible text control if the accessible name and semantics are already conveyed correctly.",
  "remediation": "Expose a stable accessible name for icon-only and loading controls, assign the correct interactive role, and synchronize disabled/busy/selected state with behavior. Prefer native accessible primitives when possible; re-test the complete action using screen readers on supported platforms.",
  "exceptions": "Decorative noninteractive icons need no control role. Controls with accurate inherited native semantics and meaningful text labels are not defects simply because they lack explicit duplicate props.",
  "supportingPublications": [
    "expo-skill-design",
    "expo-skill-native"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-design-system/SKILL.md",
    "plugins/expo/skills/expo-native-ui/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-design-system/references/audit.md"
  ]
} as const;

export default candidate;
