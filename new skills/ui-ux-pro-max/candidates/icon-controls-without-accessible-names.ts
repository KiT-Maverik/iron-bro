import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "icon-controls-without-accessible-names",
  name: "Icon-Only Controls Without Accessible Names",
  summary: "An interactive control conveys its purpose only through an icon or glyph, leaving its accessible name empty or misleading.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Buttons, navigation actions and toggles implemented as SVG icons, image glyphs or unlabeled native controls can look meaningful visually while exposing only 'button', a filename or nothing to assistive technology. The same icon may be decorative beside visible text in one location and the sole identifier of an action in another; labeling all SVGs indiscriminately can also create duplicate announcements.",
  consequences: "Screen-reader users may be unable to distinguish delete, close, search or menu controls, and voice-control users may not know what command to speak. A toggle without a conveyed pressed or expanded state can leave the user unsure whether an action succeeded.",
  detection: "Inventory interactive elements with icon-only visible contents in components, menus, toolbars and mobile navigation. Inspect the computed accessibility tree and accessible names, not just source attributes; test each control with a screen reader or accessibility inspector. Check whether toggles expose current state and whether decorative adjacent icons are hidden rather than redundantly read. Record specific unlabeled controls and user tasks they block.",
  remediation: "Keep native button semantics; provide concise, action-specific accessible names via visible text, aria-label/aria-labelledby or platform accessibilityLabel, and expose aria-pressed/aria-expanded or native equivalents when appropriate. Hide truly decorative icon artwork from the accessibility tree. Verify the computed name and state and complete the action by keyboard and screen reader.",
  exceptions: "Do not report icons next to sufficient visible control text, purely decorative images, or controls whose names come correctly from associated labels. An SVG title alone is not necessarily a reliable accessible button name across supported platforms.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max","ui-ux-pro-max-skill-ui-styling"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-ux-pro-max/references/pro-rules.md",".claude/skills/ui-styling/SKILL.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
