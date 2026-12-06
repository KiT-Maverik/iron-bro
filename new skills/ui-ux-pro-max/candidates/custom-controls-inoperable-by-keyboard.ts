import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "custom-controls-inoperable-by-keyboard",
  name: "Custom Interactive Controls Inoperable by Keyboard",
  summary: "A clickable or hoverable visual widget cannot receive focus or activate its primary action through equivalent keyboard input.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "A div, span or canvas may have an onClick handler but no focusability, interactive role or keyboard behavior. A focusable element can still be broken if Enter/Space or arrow-navigation expectations do not match its declared control type. Adding role='button' without handling keys is insufficient.",
  consequences: "Keyboard-only and assistive-technology users may not reach menus, navigation, filters or submissions; an automated click-based test can pass while real non-pointer interaction fails.",
  detection: "Review interactive event handlers and rendered roles. Navigate the page without a mouse and attempt every essential flow; inspect focus order, visible focus indication, Enter/Space activation for buttons and expected keyboard interaction for composite widgets. Compare behavior to the semantic role used and record missed operations, not only missing attributes.",
  remediation: "Replace generic clickable elements with anchors, buttons or other native controls as appropriate. For genuinely custom widgets, implement tab stops, matching keyboard semantics, state exposure and focus visualization, then test on the supported keyboard and screen reader combinations.",
  exceptions: "Static containers, noninteractive visualizations with accessible alternatives and pointer enhancements to an otherwise keyboard-operable action are not failures. Composite widgets may legitimately manage a single tab stop and internal arrow-key navigation.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max","ui-ux-pro-max-skill-ui-styling"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md",".claude/skills/ui-styling/SKILL.md",".claude/skills/ui-styling/references/shadcn-accessibility.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
