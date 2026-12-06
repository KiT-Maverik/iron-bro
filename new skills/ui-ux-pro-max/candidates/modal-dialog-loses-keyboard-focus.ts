import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "modal-dialog-loses-keyboard-focus",
  name: "Modal Dialog Opens Without Managed Keyboard Focus",
  summary: "A modal opens or closes while keyboard focus remains on obscured content, escapes into the background, or disappears instead of returning to a sensible location.",
  source: 'ai',
  category: "ALY",
  areas: ["frontend","mobile"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "Custom overlays often render a dialog without updating focus. The visual backdrop blocks pointer input but the document tab sequence still reaches background links or loses the original trigger; closing the dialog can send focus to the top of the page, particularly after trigger removal.",
  consequences: "Keyboard and screen-reader users can operate hidden controls, lose their place or be unable to dismiss a blocking dialog. In transactional flows, a mistaken background action can change data even though the modal appears to own interaction.",
  detection: "Find code rendering modal dialogs, drawers used as modals and custom focus traps. On web, open each by keyboard, inspect document.activeElement, cycle Tab and Shift+Tab, activate Escape where dismissal is allowed and close via the visible control. On native mobile, inspect accessibility focus and screen-reader navigation inside the modal rather than assuming DOM focus APIs exist. Check the focus destination after close, including when the trigger is unmounted. Distinguish modal from nonmodal popovers, which have different focus behavior.",
  remediation: "Use a maintained dialog primitive where possible. Give it an accessible title, move focus into an appropriate control, confine Tab within a genuinely modal dialog, make dismissal operable where required, and return keyboard/accessibility focus to the trigger or a logical successor on close. Ensure inert background semantics when applicable; verify with keyboard and screen reader in all open/close paths.",
  exceptions: "Nonmodal dialogs and popovers need not trap focus. A safety-critical or compulsory workflow may intentionally disallow Escape, but must still offer an appropriate accessible way to progress and must not expose background actions.",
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
