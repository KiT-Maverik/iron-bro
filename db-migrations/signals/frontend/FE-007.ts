import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-007.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-existing-design-system-bypass",
    "name": "Existing Design System Bypass",
    "summary": "Agents implement custom UI primitives rather than reusing an established design system.",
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
    "problem": "Code duplicates an existing project's vetted interaction primitive, component or design-token contract with a bespoke implementation for the same role, without a demonstrated capability gap. The custom surface may omit accessibility behavior, supported variants, theming, localization or testing conventions already encapsulated by the shared component.",
    "consequences": "Visual and interaction behavior can drift between screens and theme modes; keyboard/focus/ARIA support and validation states may differ. Teams maintain parallel fixes for bugs, tokens and accessibility regressions, and consumers cannot reliably reuse the canonical component API.",
    "detection": "For a new button, input, dialog, overlay, table, notification or similar UI construct, search the repository's exported design-system components, stories, tokens and usage examples. Compare required behavior, states, keyboard navigation, focus management, accessible name, theme and responsive variants against the existing component API. Reproduce a concrete missing contract or divergence. Verify whether the custom component is genuinely different in semantics, is a wrapper around the supported primitive, or is an approved experiment; identical-looking markup alone is not proof.",
    "remediation": "Reuse the established component when it covers the behavior; pass explicit variants, tokens and accessibility props instead of duplicating its internals. Where a necessary capability is missing, extend or compose the shared API with tests and documented compatibility rather than fork it per screen. Test keyboard, focus, disabled/loading states, theming and relevant visual regressions during replacement.",
    "exceptions": "A genuinely new interaction pattern, specialized performance or platform requirement, legacy coexistence, and deliberate short-lived experiment may warrant a new component. A shared design-system primitive must not be stretched to encode unrelated behavior merely to avoid a new component.",
    "supportingPublications": null,
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
