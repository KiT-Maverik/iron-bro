import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-016.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-overprescriptive-implementation-instructions',
    name: 'Overprescriptive Implementation Instructions',
    summary:
        'Task requirements prescribe incidental implementation choices instead of defining implementation-independent outcomes and necessary constraints.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-skills', 'agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A task specification or skill unnecessarily fixes incidental implementation details that could be left to the implementing agent without compromising required behavior, architecture or acceptance criteria.',
    consequences:
        '- Agents optimize prescribed steps rather than the intended outcome and may overlook simpler or more appropriate implementations.\n- Instructions become coupled to incidental code structure and tooling choices, increasing maintenance when implementations change.',
    detection:
        "Inspect individual task specifications and task-specific requirements embedded in skills. Distinguish the required outcome, interfaces, invariants and architectural constraints from prescribed local identifiers, library choices, method calls and implementation sequences. Determine whether each prescription protects a genuine requirement or merely dictates one possible solution.\n\nDistinction: SK-003 concerns excessive complexity of the general instruction corpus; SK-028 concerns incidental tool invocation and workflow choreography; SK-031 concerns an agent misinterpreting an acceptance criterion as a requirement to implement enforcement infrastructure. This pattern concerns the requirements themselves unnecessarily prescribing implementation choices.\n\n**Confirmation test:** Quote the exact durable instruction and identify the prescribed incidental choice, the outcome it supposedly protects and the equally valid alternative permitted by the project's real constraints. Show that the instruction prevents that alternative, adds repeated maintenance when implementation changes or produces a misleading code change. A detailed instruction is not a defect simply because it mentions an identifier or library; when no meaningful alternative or negative consequence is established, withhold a finding. Prefer SK-028 for tool-call choreography and SK-003 for general instruction-corpus complexity; file only the most precise cause.",
    remediation:
        'Express requirements in terms of goals, observable behavior, required deliverables, constraints, interfaces and verifiable acceptance criteria. Leave incidental implementation decisions to the agent within established repository architecture. Retain explicit technology or implementation requirements when they serve a demonstrated compatibility, consistency, security or other architectural need.',
    exceptions:
        'Precise identifiers, library choices or implementation steps may be required by existing public contracts, interoperability, approved architecture, reproducibility, security or compliance constraints. Implementation-independent requirements do not imply ignoring established repository conventions or leaving the desired outcome ambiguous.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
