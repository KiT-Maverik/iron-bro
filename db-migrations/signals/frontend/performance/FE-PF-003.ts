import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/performance/FE-PF-003.md; original source has not been modified. */
const signal = {
    "slug": "frontend-performance-dynamically-inserted-content-causes-unreserved-layout-shift",
    "name": "Dynamically Inserted Content Causes Unreserved Layout Shift",
    "summary": "Visible content unexpectedly moves when an image, embed, font, banner or asynchronous block appears without sufficient reserved space.",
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
    "problem": "An image without meaningful dimensions, ad/embed with uncertain height, dynamically inserted banner or asynchronously expanded block changes geometry after nearby content is already visible. Some font swaps or layout-affecting animations similarly shift existing content. The code does not reserve expected space or coordinate insertion to avoid unexpected movement.",
    "consequences": "Readers lose their place and controls move under the pointer, sometimes causing a click on the wrong target. Repeated layout shifts worsen Cumulative Layout Shift (CLS) and perceived stability, particularly on slower devices or when network timing differs from local development.",
    "detection": "Inspect CLS attribution and layout-shift records in browser traces plus field data where available. Identify which element moved, which newly sized/inserted element caused the movement, and whether the movement followed a direct user interaction. Verify whether width/height, aspect-ratio, a minimum reserved slot or stable animation layout was missing. Do not report all DOM changes or user-requested expansion as a defect without an unexpected shift.",
    "remediation": "Provide width/height or aspect-ratio for responsive media, use realistic placeholders or bounded slots for ads and async content, and avoid inserting unrequested content above already visible material. Prefer transform-based visual movement where appropriate without changing layout. For delayed content, choose placement and user-triggered loading deliberately; measure CLS improvement in lab and field.",
    "exceptions": "Some user-initiated expansion intentionally changes the page. Responsive layout naturally responds to viewport changes, and reserved slots must not create worse blank-space experiences. CLS excludes certain shifts shortly after qualifying user input, but that exemption alone is not proof of good UX.",
    "supportingPublications": [
        "web-articles-optimize-cls"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
