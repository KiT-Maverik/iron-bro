import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Candidate only; not registered for import. */
const candidate = {
  slug: "ime-confirmation-accidentally-submits-form",
  name: "IME Candidate Confirmation Accidentally Submits a Form",
  summary: "Custom Enter-to-send or Enter-to-search shortcuts mistake an input-method editor's composition confirmation for a user command.",
  source: 'ai',
  category: "CRS",
  areas: ["frontend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: ["browser"],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "East Asian text input methods use Enter to select or confirm composed characters. A keydown handler that blindly submits when key==='Enter', or checks composition state after allowing a default submit, can send incomplete text, navigate away or clear the field. Browser event ordering may deliver a confirmation keydown after compositionend.",
  consequences: "Messages may be sent prematurely, searches run on partial queries and users may lose uncommitted input. The bug can remain invisible to developers testing only a Latin keyboard.",
  detection: "Find Enter keyboard handlers attached to editable fields, forms and custom chat/search components. Inspect event.isComposing, compatibility handling for affected browsers such as keyCode 229, default cancellation, repeat keys and modifier policies. Manually test supported Korean/Japanese/Chinese IMEs, including confirmation Enter followed by a distinct intended submission and Safari configurations where relevant.",
  remediation: "For a custom Enter shortcut, first match the intended unmodified Enter key (leave Shift+Enter and other modifiers to their documented behavior); cancel its default action before returning early for event.isComposing or the narrow keyCode 229 compatibility case. Do not submit on key repeats. For a separate, intentional Enter press use the form's requestSubmit path so constraint validation still runs, and retain an accessible explicit submit button. Verify real Korean, Japanese and Chinese input methods on supported browsers, not only synthetic events.",
  exceptions: "Forms without a custom Enter shortcut may correctly rely on normal browser submission. The keyCode 229 fallback is only a narrow compatibility measure, not a reason to base all keyboard logic on deprecated key codes.",
  supportingPublications: ["ui-ux-pro-max-skill-ui-ux-pro-max"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  commit: '10c940056cce709c05df020b40e7113d62b3a30e',
  sourcePaths: [".claude/skills/ui-ux-pro-max/SKILL.md",".claude/skills/ui-ux-pro-max/references/quick-reference.md","docs/ime-composition.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
