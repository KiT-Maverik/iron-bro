import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-003.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-overengineered-agent-instructions',
    name: 'Overengineered Agent Instructions',
    summary:
        'Agent guidance micromanages implementation with excessive detail rather than clear outcomes and constraints.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-skills', 'prompts'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Agent instructions prescribe many low-value implementation details and repeated procedural steps.',
    consequences: '- Agents must spend context on instructions that do not improve outcomes.',
    detection:
        "Check mandatory instructions for redundant steps or incidental implementation micromanagement.\n\nDistinction: Focus on the volume and complexity of mandatory general agent guidance, not one task's overly specific implementation instructions.\n\n**Confirmatory review:** Read the reusable instruction corpus actually loaded for a representative task. Identify mandatory repeated commands, low-value implementation details, nested conditionals and boilerplate that consume context or conflict with canonical tool configuration. Compare a smaller rule centered on requirements and validation evidence; test that safety/contract invariants are preserved. Distinguish broad instruction-corpus bloat from SK-016's single-task implementation prescriptions and SK-028's tool-call choreography. Raw file length alone is insufficient.",
    remediation:
        'Keep agent instructions focused on constraints, ownership, decision rules and completion evidence.\n\nKeep high-priority shared instructions concise and normative; reference existing linters, scripts and focused runbooks instead of repeating low-level commands. Remove duplicated or outdated requirements only after checking they do not guard a live safety boundary. Test representative tasks before and after simplification.',
    exceptions:
        'Detailed procedures are justified where exact steps are mandatory for safety or consistency. Large regulated or safety-critical procedures may need detailed steps; remove them only after checking that the same assurance remains verifiable.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
