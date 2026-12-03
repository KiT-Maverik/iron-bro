import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/RI-TL-001.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-operator-configuration-exposes-internal-application-wiring',
    name: 'Operator Configuration Exposes Internal Application Wiring',
    summary:
        'Routine environment changes require editing a large internal component graph or low-level framework settings unrelated to the desired operational parameter.',
    source: 'ai',
    category: 'EFC',
    areas: ['tooling'],
    problem:
        'Operational knobs such as dependency addresses, instance names or timeouts are interleaved with internal dependency-injection/container wiring. An operator must edit structurally critical configuration code to change one environment-specific value, creating risk of an unrelated typo or accidental semantic change.',
    consequences:
        '- A small production configuration change can accidentally break component initialization, routing or object relationships.\n- Operators must understand implementation internals and cannot reliably review the intended change independently of structural code.',
    detection:
        "- Inspect the actual operator workflow and deployment manifests: which keys must change across environments, which files and editors they must touch, and whether unrelated dependency wiring is mutable in the same step.\n- Look for hand-edited large XML/JSON/YAML or code files that expose mutable internal graphs instead of a narrow documented environment parameter surface. Check whether templates, schema validation or generated configuration already protect the internals.\n- Do not classify a framework's large generated config as a defect unless a **routine operational change** requires risky manual edits there.",
    remediation:
        '- Separate environment-specific inputs from fixed application wiring using narrowly scoped validated parameters, runtime overlays, secret references or versioned deployment values.\n- Preserve immutable internal wiring in release artifacts, validate operator-facing configuration and document intended owner and deployment boundaries.',
    exceptions:
        '- Small internal applications or generated declarative manifests can be safe to edit when changes are reviewed, validated and not coupled to unrelated implementation choices.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
