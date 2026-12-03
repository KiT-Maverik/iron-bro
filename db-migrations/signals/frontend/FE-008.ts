import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-008.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-accessibility-as-afterthought",
    "name": "Accessibility as Afterthought",
    "summary": "Accessibility requirements are deferred until after component implementation.",
    "source": "ai",
    "category": "ALY",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "Accessibility is treated as a late QA or polish task rather than a design and implementation requirement. Even when a team uses accessible design-system components, accessibility can be lost through page-level composition: headings with the wrong hierarchy, controls without context-specific names or validation messages, visually presented interactions without a keyboard model, or focus order that does not match the user's task. The component's generic accessibility does not define every instance-specific semantic decision.",
    "consequences": "Screens can be inaccessible even though component-level checks pass. Late remediation may require redesigning information hierarchy, changing control composition, writing new interactions and retesting complex flows. Accessibility regressions become more expensive as component instances multiply.",
    "detection": "Inspect design acceptance criteria, component usage, semantic HTML, heading levels, focus order, error associations, keyboard interaction and representative assistive-technology flows. Compare the intended purpose of each component instance against its accessible name/role/state and its surrounding context. For example, test whether identical accessible buttons become distinguishable when repeated. Confirm a missing requirement or inaccessible experience; a missing annotation by itself is not necessarily a defect. FE-AX-001 through FE-AX-003 capture narrower failed widgets/drag-and-drop/alt semantics: choose the most specific actual finding.\n\n**Implementation-level evidence gate:** Inspect a real composed page, route or reusable screen template whose code makes an accessibility requirement impossible, inconsistent or missing across multiple uses. For example, a form-field abstraction accepts only placeholder text and has no stable way to attach a label or error description to the resulting input, or a reusable dialog workflow fails to restore focus on close. Cite the rendered role/name/description, keyboard or focus path and the exact owning component/template that produces the failure; verify with keyboard/assistive-technology checks where appropriate. A meeting, task or design annotation that did not mention accessibility is **not by itself** a finding. If the concrete defect is only one broken widget, use the narrower FE-AX signal; use FE-008 where a shared **composition contract or reusable implementation pattern** repeatedly leaves necessary semantics unspecified or untestable. Do not claim a team postponed accessibility without evidence of its process.",
    "remediation": "Specify accessibility requirements at design time with instance-level annotations or component documentation: labels, heading levels, landmarks, input errors, focus transitions, dynamic announcements and non-pointer interactions. Include these in definition of done, test plans, component examples and acceptance checks. Validate interactions in the assembled page, not only isolated Storybook stories. Reuse accessible primitives without assuming their composition is automatically accessible.",
    "exceptions": "Simple presentational views may need fewer annotations, and appropriate requirements vary by control. A design system may already provide safe defaults for many cases; do not ask for redundant annotations without showing an actual decision that needs to be conveyed.",
    "supportingPublications": [
        "github-engineering-user-experience-design-system-annotations-part-1-how-accessibility-gets-left-out-of-components"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-github"];
export default signal;
