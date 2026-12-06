import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Independent candidate — awaiting editorial review; never auto-import. */
const candidate = {
  "slug": "keyboard-obscures-mobile-form-primary-action",
  "name": "On-Screen Keyboard Obscures the Form's Primary Action",
  "summary": "A mobile form's focused input or Save/Continue action is hidden behind the software keyboard with no reliable way to reach it.",
  "source": "ai",
  "category": "UXP",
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
  "problem": "A fixed-height or absolutely positioned form may appear correct with the keyboard closed while failing to account for keyboard frame changes and safe-area insets. On smaller devices, screen-reader zoom or larger text can make this worse.",
  "consequences": "Users cannot complete the primary task, may need to dismiss the keyboard repeatedly, or accidentally abandon entered data because the submit action is out of view.",
  "detection": "Open each affected form on supported iOS/Android devices at small screen sizes and large font settings. Focus bottom fields, change orientation when supported, and check whether the submit action remains visible or scrollable and responds to the first tap. A form with a reliable scrolling/dismissal path is not automatically a defect.",
  "remediation": "Use an appropriate keyboard-aware scroll/container or keyboard-controller integration; account for insets and avoid hardcoded keyboard heights. Keep the submit control reachable while preserving focus behavior and verify it with real keyboard appearance and dismissal on both platforms.",
  "exceptions": "Full-screen hardware-keyboard-only workflows or forms that intentionally move the action into a separate accessible step may not need an always-visible primary button.",
  "supportingPublications": [
    "expo-skill-native",
    "expo-skill-design"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "expo/skills",
  "commit": "1223b9b2e3e2081f6728369472601990515d9c58",
  "sourcePaths": [
    "plugins/expo/skills/expo-native-ui/SKILL.md",
    "plugins/expo/skills/expo-design-system/SKILL.md"
  ],
  "status": "awaiting-editorial-review",
  "supportingReferencePaths": [
    "plugins/expo/skills/expo-design-system/references/native-slop.md"
  ]
} as const;

export default candidate;
