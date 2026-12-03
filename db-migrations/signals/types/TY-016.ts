import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-016.md. */
const signal = {
    slug: 'open-object-shapes-treated-as-closed-configuration-contracts',
    name: 'Open Object Shapes Treated as Closed Configuration Contracts',
    summary:
        'Code expects unknown configuration keys to be rejected although TypeScript structurally accepts extras after an object leaves a fresh-literal checking context.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types', 'api'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A configuration/options API assumes the supplied object can contain only recognized keys, but the caller may build the value through an intermediate variable, spread or generic helper. TypeScript excess-property checking catches some unexpected keys on fresh object literals; normal structural assignment does not enforce an exact/sealed object type. Consequently, a misspelled optional option (for example, `darkmode` rather than `darkMode`) may be silently ignored while the caller believes it was applied.\n\nThe problem is an **unverified exact-key requirement at an actionable configuration boundary**, not the presence of extra object fields in general. TY-014 concerns incorrect assumptions about class-constructor provenance, and TY-013 concerns unvalidated external runtime input.',
    consequences:
        '- Callers can silently lose an intended setting and unknowingly retain defaults.\n- Changes in optional-key names may produce undiscovered no-op settings across call sites.\n- Reviewers may assume TypeScript enforces an exact shape when intermediate objects are permitted.',
    detection:
        '1. Identify a finite option-key contract whose consumers intentionally reject, diagnose or must honor every supplied option.\n2. Trace objects passed through variables, object spread, generic functions or runtime deserialization rather than directly fresh literals. Confirm the intended typo/unknown-key behavior is not enforced there.\n3. Demonstrate a realistic typo or unknown key that type-checks but is not honored, together with a consequential effect; extra properties that are safely ignored by design are not a finding.\n4. Check existing `satisfies`/annotations on **fresh object literals**, explicit key validators, generated clients and documented extensibility mechanisms. `satisfies` does not make object types exact: properties flowing through variables, spreads or index signatures may evade excess-property checking. Verify the actual key-rejection mechanism rather than treating a static annotation as a runtime schema.',
    remediation:
        'For directly authored option literals, use an annotation or `satisfies` at creation to catch misspelled **explicit** keys. When options arrive via spreads, intermediate variables, generic builders or external data and exact keys are a real requirement, enforce that policy separately: validate the resulting key set, use a verified builder that checks it, or reject unknown fields at the runtime boundary. Make supported extension/pass-through keys explicit. Test misspelled direct keys, spread-in unknown keys and dynamically supplied options; do not assume `satisfies` alone covers all three.',
    exceptions:
        'Plugin extensions, forward-compatible objects, structural subtyping and generic pass-through fields may intentionally allow extra properties. TypeScript object types are open by design; requiring runtime exactness for harmless extra keys can be unnecessary. Report only an actual broken expectation concerning which keys must be accepted, rejected or diagnosed.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
