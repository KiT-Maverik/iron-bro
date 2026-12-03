import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/css/FE-CSS-001.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-css-overlay-trapped-under-a-sibling-stacking-context",
    "name": "Overlay Trapped Under a Sibling Stacking Context",
    "summary": "A tooltip, menu or overlay remains behind unrelated content because its ancestor stacking context is ordered below a sibling.",
    "source": "ai",
    "category": "UXP",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "CSS z-index values are compared within their stacking context, not across the whole document. An overlay may have an enormous z-index but remain below a header or another sibling because its ancestor has a lower position in the parent stacking context. Contexts arise through many properties besides positioned z-index, including transforms, opacity, isolation, filters, sticky/fixed positioning and certain flex/grid item rules.",
    "consequences": "Critical menus, dialogs, tooltips or popovers appear partially hidden and cannot be interacted with as intended. Developers may accumulate arbitrary giant z-index values without fixing the underlying paint-order relationship, making layering harder to maintain.",
    "detection": "Reproduce the overlap in the relevant viewport and DOM/CSS tree. Trace the stacking contexts from the hidden element up to the nearest ancestor compared with the covering element, noting position, z-index, transform, opacity, isolation, top-layer usage and overflow clipping. Prove that the overlay cannot outrank the covering sibling because of its parent context. Avoid claiming every large z-index or every stacking context is wrong; some are deliberate boundaries. Distinguish painting order from clipping, which is a different constraint.",
    "remediation": "Remove an unnecessary stacking-context trigger, rearrange the overlay at a suitable common layer, or use a well-defined overlay/portal/top-layer strategy (for example a native dialog/popover where its semantics fit). If layering is legitimately nested, adjust the appropriate *ancestor* context rather than making child z-index larger. Recheck focus, scrolling, accessibility and click handling after moving overlays in the DOM.",
    "exceptions": "Intentional isolated layers are often correct; an overlay should not always outrank a modal or alert. CSS top layer and browser-native primitives follow different ordering mechanics. If the problem is overflow clipping rather than stacking, fix that root cause instead.",
    "supportingPublications": [
        "joshwcomeau-css-stacking-contexts"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
