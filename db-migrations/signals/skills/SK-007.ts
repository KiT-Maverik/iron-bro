import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-007.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-unstructured-complex-workflows',
    name: 'Unstructured Complex Workflows',
    summary: 'Multi-stage tasks lack explicit stages, inputs, outputs, and transitions.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Complex tasks lack explicit stages with inputs, outputs, dependencies and transition conditions.',
    consequences: '- Agents skip dependencies, repeat work, or lose the intended sequence.',
    detection:
        "Trace a long workflow's stages, required outputs and dependency handoffs.\n\n**Confirmatory review:** Trace a real complex task's instructions from entry to delivery, mapping each prerequisite, durable artifact, review stage and authorization handoff. Show an actual missing stage transition or untracked dependency that can cause work to execute in the wrong order, be repeated, or be declared finished without a required artifact. Do not demand stage machinery for simple independent work or a workflow already controlled by an equivalent issue/CI state machine.",
    remediation:
        'Decompose genuinely complex workflows into meaningful stages with entry conditions, deliverables and transitions; keep simple tasks lightweight.\n\nDefine only the meaningful stages and their entry evidence, deliverables, owners and transitions. Keep the canonical checklist or workflow state in one place, let CI verify mechanical prerequisites and avoid duplicate stage descriptions across documents.',
    exceptions:
        'Simple tasks need not be converted into rigid multi-stage processes. Dynamic exploration can choose its next step from evidence instead of a predefined sequence; rigid stages should not hinder legitimate research.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
