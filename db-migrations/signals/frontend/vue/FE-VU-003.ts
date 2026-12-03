import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-003.md; original source remains immutable. */
const signal = {
    "slug": "frontend-vue-vue-child-mutates-parent-owned-prop-data",
    "name": "Vue Child Mutates Parent-Owned Prop Data",
    "summary": "A Vue child changes parent-owned prop objects or arrays without an agreed ownership and update contract.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "vue"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A child directly reassigns a prop or mutates a nested object/array received from the parent. Direct prop assignment is guarded by Vue, but reference-type nested values can still be modified. That can silently bypass the intended parent-to-child ownership boundary.",
    "consequences": "Parent state changes in response to child implementation details, making update paths unclear and violating assumptions of sibling components. Debugging becomes difficult when mutation occurs far from the component that owns the data.",
    "detection": "Trace assignments and mutating operations through props and their nested references. Check whether the parent expects and authorizes in-place shared mutation, whether the child communicates its intent via emits or model bindings, and whether state changes are observable in the parent. A child editing an explicitly shared reactive model is not necessarily a defect.",
    "remediation": "For display transformations, use a computed value rather than mutating the prop. For child-initiated edits, emit an explicit update event or use a well-defined `v-model`/`defineModel()` contract supported by the project's Vue version. If local drafting is required, create owned local state and commit edits deliberately. Define ownership for deeply nested structures rather than cloning blindly.",
    "exceptions": "Vue documentation acknowledges tightly coupled components that intentionally mutate nested object/array props; a well-documented shared mutable contract may be justified. Do not report ordinary reads or immutable transformations as mutation.",
    "supportingPublications": [
        "vuejs-guide-components-props"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
