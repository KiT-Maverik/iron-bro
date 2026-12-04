import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-004.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'generated-artifact-context-pollution',
    name: 'Generated Artifact Context Pollution',
    summary: 'Agents inspect generated output, caches, or bundles rather than canonical source files.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An agent's checked-in search defaults, authoring entrypoint, or retrieval policy treats generated bundles, compiled JSON, coverage output, caches, or emitted declarations as equal to the canonical editable sources for an implementation task. It routinely sends the agent to derived artifacts instead of inputs that produce them. The repeatable design concern is missing source precedence or scope filtering, not the presence of generated files.",
    consequences:
        'Duplicate matches crowd out relevant contracts and use unnecessary context and retrieval capacity. A coding agent may propose edits to overwritten files, copy obsolete minified behavior, or report problems against emitted code rather than its generator or authoring sources; fixes may disappear on the next build.',
    detection:
        'Inspect checked-in search configuration, generator scripts, ignore patterns, file markers, and agent entrypoint instructions. For a representative feature change, trace search hits to authored files and identify repeated high-ranked generated matches or decisions based on derived output when canonical source is available. Demonstrate an actionable misdirection or systematic exposure; merely having a dist directory is not proof. Check whether the task is diagnosing a generator regression, production bundle, or build artifact, in which case inspecting output is appropriate. Verify any source maps and revision links before claiming a generated file is stale.',
    remediation:
        'Make authored source roots, generated ownership, and exceptional inspection paths explicit. Default authoring-oriented searches to canonical sources through task-scoped path selection or ignore/ranking rules, with an opt-in route to generated output for debugging. Link generated files to inputs and test retrieval on representative tasks; avoid hiding generated declarations needed for consumer API analysis.',
    exceptions:
        'Code-generation debugging, emitted JavaScript investigation, production-bundle diagnosis, source-map validation, and reproducibility checks legitimately require output files. A generated declaration from an external package may be the only available contract. Avoid unconditional rules that hide relevant artifact evidence.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
