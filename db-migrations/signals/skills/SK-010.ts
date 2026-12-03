import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-010.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-contradictory-agent-instructions',
    name: 'Contradictory Agent Instructions',
    summary: 'Different instructions demand incompatible behavior without precedence rules.',
    source: 'human',
    category: SignalCategoryCode.CRS,
    areas: ['agent-skills', 'documentation'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Applicable instructions demand incompatible behavior without clear scope or precedence, including when one source was updated and another was not.',
    consequences: '- Behavior depends on which document an agent happens to read first.',
    detection:
        'Find conflicting agent rules lacking precedence or applicability boundaries.\n\n**Confirmatory review:** Enumerate the instructions applicable to one supported task and quote the two mandates that cannot both be followed. Trace their file scopes, effective precedence, loading rules and version constraints; verify that the conflict creates a real execution ambiguity or incompatible outcome. Distinguish rules for different packages, environments or stages before requesting a single global policy. Similar wording without contradiction is not enough.',
    remediation:
        'Reconcile conflicting mandates, define applicability and precedence where necessary, and review dependent instructions when policies change.\n\nReconcile the concrete collision by fixing one source of truth or documenting the exact scope and precedence of each rule. Keep task-specific overrides explicit and ensure agents encounter only compatible instructions for a given phase.',
    exceptions:
        'Different rules can coexist when they apply to disjoint packages or environments. Stage-specific exceptions and more restrictive safety rules can coexist when precedence and applicability are clear.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
