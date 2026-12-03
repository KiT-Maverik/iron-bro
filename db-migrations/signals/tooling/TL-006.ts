import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-006.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-repetitive-ai-file-generation',
    name: 'Repetitive AI File Generation',
    summary:
        'Agents repeatedly author boilerplate files that a deterministic generator could materialize from compact structured input.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling', 'agent-workflows'],
    problem:
        'A recurring agent workflow manually reconstructs the same predictable file layout, imports, wrappers, identifiers or configuration from a small structured input. The bulk of the work is a deterministic transformation, yet each run asks the model to reproduce it instead of authoring only the information that needs judgment. The issue requires **repetition and a reliable derivation rule**, not merely the presence of several similar files.',
    consequences:
        '- Repeated token use, tool calls and manual review add cost without adding engineering judgment.\n- Equivalent generated files may differ accidentally in imports, naming, ordering or required boilerplate, causing avoidable defects.\n- Fixing a shared template defect can require editing many independently authored copies.',
    detection:
        'Inspect at least one representative generated batch and the instructions that produce it. Separate fields that require author judgment from mechanical transformations; check whether repeated outputs can be derived from the same stable input and whether variations are actually intentional. Look for recurring correction of naming, imports or scaffolding and compare the likely maintenance cost of a generator with the observed frequency and volume of the task. **Confirm** that a deterministic transformation would remove meaningful recurring work without losing required flexibility. A one-off, small or genuinely creative set of files is not sufficient evidence.\n\n**Overlap and automation gate:** Verify a recurring, repo-visible artifact-production workflow in which the same **file structure or imports** are reconstructed from a small input across multiple independent runs, and demonstrate an executable deterministic mapping for the mechanical portion. Prefer SK-004 when the defect is agent instructions that make the model reason over existing formatting/sorting conventions; prefer TL-004 when the issue is reimplementing a standard formatting/build tool. Use TL-006 for repeated **materialization of files**, not every repetitive instruction or any use of code generation. A generator is recommended only when the recurring work it replaces outweighs its schema, maintenance and debugging costs.',
    remediation:
        'Define a compact, validated source format and use an existing scaffolder or small deterministic generator to produce only the derivable artifacts. Create and review one representative file manually before encoding the rule; preserve explicit extension points for content requiring judgment. Test the generator for reproducibility, missing inputs and stable output, and document which artifacts are generated versus editable. Avoid building a new framework when a template or existing tool is adequate.',
    exceptions:
        'Distinct implementations, low-frequency changes and files with substantial case-specific reasoning may be easier to maintain by hand. Automation can be a net loss when its inputs are opaque or its generator becomes more complex than the repeated work. Code generation also does not replace human or agent review of the actual semantics.',
    supportingPublications: ['ub-mode-guide-rev-3da62bf'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
