import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-028.md; no author-set database ID. */
const signal = {
    slug: 'skills-instruction-micromanagement',
    name: 'Instruction Micromanagement',
    summary: 'Skills prescribe incidental tool calls and sequences without material effect on the outcome.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-skills', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Skills dictate incidental commands rather than necessary invariants and deliverables.',
    consequences: '- Instructions grow brittle as tools and workflows change.',
    detection:
        "Inspect skills for brittle instructions governing incidental tool invocation.\n\nDistinction: Focus on a skill's incidental tool-invocation sequences, not a task's prescribed implementation style.\n\n**Review procedure:** Inspect a reusable skill for mandated tool names, command spelling and rigid sequences. Identify instructions that are not preconditions, safety checks or necessary API semantics, and trace a concrete failure when a renamed tool or alternate equivalent command is used. Compare to a goal/constraint-based workflow with the same verified outputs. Distinguish tool-specific mandatory setup from incidental choreography and from SK-016's implementation instructions.",
    remediation:
        'Rewrite skills around purpose, applicability, constraints and verifiable outcomes.\n\nDescribe required state transitions, evidence and safety boundaries rather than incidental per-tool calls. Reference current tool help or canonical scripts, and prescribe exact order only when an operation is order-sensitive. Test that an agent can adapt tools without violating the contract.',
    exceptions:
        'Prescriptive command sequences are valid when a workflow depends on exact execution order.\n\nExact command sequences can be essential for schema migrations, secure approvals, recovery, reproducible releases or provider API contracts. A mandatory order that prevents data loss is not micromanagement.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
