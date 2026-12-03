import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-004.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-business-logic-embedded-in-ui",
    "name": "Business Logic Embedded in UI",
    "summary": "Business rules live inside components where reuse and isolated testing are difficult.",
    "source": "ai",
    "category": "ARC",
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
    "problem": "An application-level decision—such as eligibility, pricing, authorization-related policy, order approval or a domain invariant—is implemented primarily inside a render function, browser event handler or view lifecycle callback. The rule's behavior is therefore coupled to presentation state and delivery mechanics **despite a genuine need to reuse, modify or verify the policy independently**. UI formatting, widget interaction, client-side feedback and presentation-specific validation do not automatically qualify as business rules.\n\nA rendering component owns **reusable domain rules**—such as eligibility, pricing, permissions or workflow transitions—that should remain valid independently of the view. When those rules are embedded in event handlers, effects or render branches, other entrypoints must duplicate or depend on UI code. This is different from view-specific presentation logic or a component locally coordinating a domain service.",
    "consequences": "- A second delivery path (mobile, CLI, background job, server endpoint) may reimplement the same rule and gradually disagree with the UI behavior.\n- Tests of domain decisions may need to mount components, reproduce events and configure browser dependencies that are irrelevant to the policy.\n- UI redesign or framework migration can touch application decisions, increasing regression risk when the change should concern only presentation.\n\nThe same policy can diverge across screens, API paths or clients; domain tests require UI mounting, and rendering lifecycle changes can unintentionally alter business outcomes. A large component is not, by itself, evidence that its logic belongs elsewhere.",
    "detection": "1. Select a real domain decision in a UI component and identify its authoritative inputs, outputs, owner and supported callers. Distinguish user-feedback validation from a rule that must hold independently of the browser.\n2. Trace the same decision across server endpoints, batch jobs, mobile clients or other screens. Check for duplicated logic, divergent outcomes, UI-only enforcement of a security/business invariant, or test setup that needlessly requires a rendered view.\n3. Determine whether the rule can be exercised as a focused operation with complete use-case inputs and outputs, without importing rendering or browser-state dependencies. Confirm a practical change, reuse, consistency or testability cost before raising the signal.\n4. If a rule must be authoritative server-side, moving it to a client-side helper is **not** a sufficient security fix; ensure the authoritative execution path enforces the invariant.\n\n**Overlap:** TE-006 diagnoses production design that blocks focused tests generally; CA-007 diagnoses inability to find owned use cases; CC-009 diagnoses an actual reverse source dependency. Report the best-supported root cause.\n\nInspect component event handlers, hooks and rendering branches for nonvisual decisions. Trace whether the same business invariant must hold in another screen, server operation or background job, and whether it is separately validated at the authoritative boundary. Confirm a real coupling, duplication or inconsistent domain decision; simple conditional rendering, formatting and ephemeral UI state are normal. Distinguish from general monolithic-component signals and report a single root cause.",
    "remediation": "Move a genuinely reusable or authoritative policy into a cohesive use-case/domain operation with explicit inputs and outputs, then call it from thin UI adapters where appropriate. Keep view state, formatting, event choreography and local feedback in the component. Preserve necessary server enforcement and test the rule independently, then cover UI wiring and supported alternative callers with integration tests. Avoid duplicating domain objects, introducing a framework-independent layer for a one-off widget condition, or moving presentation-specific behavior into the domain.\n\nExtract a pure domain operation or application service with explicit inputs and outputs; have UI code call it and render derived state. Put authoritative validation and permission checks at the proper trust boundary, not only in client components. Use framework state/data flow for synchronization; **Duplicate Observed Data** is a contextual refactoring idea, not a demand to create a parallel observer model. Test the domain rule without UI and verify that user interactions preserve behavior.\n\n**Observer boundary:** A model-to-view subscription can notify the UI after a domain operation, but Observer does not determine or authorize the domain transition. Prefer the framework’s existing reactive data flow over an extra event bus. If completing required business work depends on a UI listener being registered, investigate `RG-DP-009` separately; report one root cause.",
    "exceptions": "Small presentation-specific branching can remain in a view.\n\n**Clean Architecture source note (Chapter 31):** Robert C. Martin, *Clean Architecture*, Chapter 31 (supplied PDF pp. 215–216), explains that web, desktop and mobile GUI technologies can change independently of the application's core use cases. It proposes a boundary around **complete input data, use-case processing and result data**, while acknowledging that the fine-grained browser interaction cannot always be abstracted. This directly supports FE-004 only when reusable business policy is needlessly trapped in UI code.\n\nPresentation-only policy (show/hide, local validation hints, animation and transient form state) can rightly live in components. Avoid additional services or layers for trivial UI-only rules, and do not move browser-specific concerns into domain packages.",
    "supportingPublications": [
        "clean-architecture",
        "refactoring-duplicate-observed-data"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["clean-architecture"];
export default signal;
