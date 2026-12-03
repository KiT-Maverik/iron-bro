import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-004.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-delegating-deterministic-work-to-ai',
    name: 'Delegating Deterministic Work to AI',
    summary:
        'Agent instructions delegate reproducible mechanical operations to AI reasoning instead of suitable deterministic tools.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['agent-skills', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Skills, repository rules or workflows require agents to perform mechanical transformations manually, or repeatedly reason about conventions that suitable deterministic tooling could enforce.',
    consequences:
        '- Mechanical instructions and their execution consume agent context, tokens and time, and introduce avoidable inconsistencies.',
    detection:
        'Inspect skills and repository rules for detailed mechanical formatting, ordering or transformation requirements. Determine whether an existing configured formatter, linter, autofix rule or simple deterministic script can reliably perform the operation without changing intended semantics.\n\n**Code-evidence gate and overlap:** Identify a checked-in agent instruction, workflow or prompt that repeatedly requires model reasoning for a deterministic, verifiable transformation; show the task and the existing reliable tool or narrowly justified script that could replace it. A one-off manual edit by an agent is insufficient evidence. Prefer TL-004 when the actual defect is building a bespoke formatter or linter instead of using an existing tool. Prefer AI-001 for unjustified agent autonomy without a specific mechanical task. Use this signal for a durable **allocation of mechanical work to agents**; do not file multiple findings for one mechanism.',
    remediation:
        'Assign reproducible mechanical operations to appropriate deterministic tools, such as Prettier for supported formatting conventions or suitable lint autofixes and plugins for import organization and sorting. Reference the canonical tool configuration or command from agent instructions rather than restating its mechanical rules. Reserve AI effort for judgment, design and substantive authoring.\n\nDistinction: TL-004 concerns unnecessary custom replacements for standard tooling; TL-006 concerns repetitive production of files that a generator can materialize.',
    exceptions:
        'Keep agent judgment for transformations with semantic ambiguity or where no reliable deterministic rule exists. Sorting properties or imports can change behavior in some cases; automate only where the transformation is safe. A short one-off operation may not justify new tooling.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
