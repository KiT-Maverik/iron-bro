import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-005.md; editorial slug and original chapter references are distinct from DB identity. */
const signal = {
    "slug": "philosophy-software-design-use-case-specific-policy-embedded-in-a-general-purpose-module",
    "name": "Use-Case-Specific Policy Embedded in a General-Purpose Module",
    "summary": "A reusable mechanism implements one consumer's policy, forcing unrelated use cases to depend on it.",
    "source": "ai",
    "category": "ARC",
    "areas": [
        "cross-cutting"
    ],
    "architectureStyles": [
        "agnostic"
    ],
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
    "problem": "A general-purpose module directly encodes a particular caller's UI commands, workflow, presentation state, or application decision instead of exposing coherent mechanism-level capabilities. In the book's text editor, a text-store module provides `backspace` or `deleteSelection` methods coupled to UI behaviors rather than general insert/delete-range operations. The reusable mechanism then changes whenever one caller's policy changes.",
    "consequences": "- Changes in specialized UI or workflow behavior cascade into an otherwise stable core.\n- Other consumers must learn irrelevant concepts and dependencies.\n- New use cases add one-off methods or branches, inflating the core interface.",
    "detection": "1. Establish the module's actual responsibility and consumers. Inspect its signatures, imports and branches for concepts owned by one higher-level use case.\n2. Trace a plausible supported consumer change and see whether it forces an edit to the lower-level reusable module despite no change to the mechanism's domain.\n3. Verify that a small, coherent set of existing or feasible general operations would support current use cases without reimplementing nontrivial low-level mechanics.\n4. Distinguish legitimate domain invariants or broadly useful defaults from caller-specific policy; a module being used by only one caller is not proof of a defect.\n\nUnlike CC-011 (general utilities owned by a specialized module), this is _specialized policy penetrating a general mechanism_. Unlike APSD-001, it identifies the specific ownership mismatch. Report one root cause, not several overlapping signals.",
    "remediation": "Move application policy to the layer that owns it. Replace one-off operations in the core with meaningful general capabilities (such as range editing), while keeping storage rules, validation and complicated bulk mechanisms encapsulated in the core. Validate both existing callers and a representative new use case.",
    "exceptions": "An application-specific module may appropriately contain specialized code. Stable, explicitly supported convenience operations can be valuable. Do not add speculative extensibility or expose excessively granular primitives that force every caller to duplicate mechanism-level logic.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
