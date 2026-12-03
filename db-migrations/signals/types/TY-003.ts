import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-003.md; original historical ID TY-003. */
const signal = {
    slug: 'missing-machine-verifiable-output-contracts',
    name: 'Missing Machine-Verifiable Output Contracts',
    summary: 'Agent outputs lack schemas or other deterministic validation despite requiring exact structure.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'types'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An agent is required to produce machine-consumed code, configuration, a manifest, an API payload or another artifact with an exact shape, yet the repository relies on prose instructions and manual inspection rather than a checked authoring contract. There is no authoritative type, parser, schema or deterministic validation step at the point where the artifact is accepted. The absence is problematic only for outputs whose structure matters to a downstream consumer, not for exploratory text.',
    consequences:
        'Invalid fields, missing required properties, wrong unions or malformed formats may pass agent review and fail only at build, import or runtime boundaries. Different agents may implement incompatible interpretations of the same prose contract, increasing rework and making regressions difficult to localize.',
    detection:
        'Identify a specific machine-consumed output produced or edited by agents: generated TypeScript modules, JSON configuration, dataset records, scripts or tool payloads. Trace it into the consuming parser/compiler/importer. Inspect the declared schema, strictness, validation command, feedback surfaced to the agent and whether the actual CI/materialization path runs it. Try a representative invalid but syntactically plausible artifact (wrong discriminator, missing required field or unknown key) and establish whether it is rejected before publication. A human-facing checklist alone is not an executable contract; conversely a TypeScript compiler, generated type check, native schema validator or existing importer can already provide sufficient enforcement. Do not require JSON schemas for free-form proposals, conversation text or artifacts that are not consumed structurally.',
    remediation:
        'Choose one authoritative contract close to the consumer: a typed authoring interface and compiler check, Zod/JSON Schema plus strict parser, or a deterministic validator for domain-specific formats. Expose a targeted command and actionable path/field diagnostics to the agent, and run it at the relevant integration gate. If the runtime schema already exists, infer or generate static types from it instead of maintaining duplicated declarations. Verify with both known-valid and known-invalid artifacts and check that enforcement runs in the actual workflow.',
    exceptions:
        'Free-form exploratory content and provisional drafts may intentionally lack a machine-readable contract until publication. A generator or compiler can already guarantee the required shape without redundant validation layers. Schema validation confirms structure, not substantive correctness; separately review meaning and source evidence.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
