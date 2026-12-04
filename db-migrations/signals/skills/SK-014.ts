import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-014.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-missing-agent-discovery-layer',
    name: 'Missing Agent Discovery Layer',
    summary: 'Agents have no obvious entry point for repository instructions, structure, and available workflows.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['repository', 'agent-context'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Agents cannot reliably discover repository structure, applicable rules, available skills and workflows, permitted actions or restrictions from an obvious starting point.',
    consequences: '- The agent improvises conventions and misses available procedures.',
    detection:
        'Starting from the repository root with no prior chat context, determine whether a new agent can discover applicable instructions, reference modules and validation commands.\n\n**Confirmatory review:** Start from the root files and normal entrypoints a freshly authorized repository agent can access. Try to identify directory structure, canonical contracts, applicable restrictions and validation commands without prior chat. Verify whether existing README, package scripts or explicit task metadata already provide that path. Report only when the missing discoverability causes a credible avoidable wrong tool, duplicate code or missed invariant; absence of a file literally named AGENTS.md is not sufficient.',
    remediation:
        'Provide a concise discoverable entrypoint such as AGENTS.md where supported, with scoped references to repository structure, skills, commands, capabilities and constraints. Preserve progressive disclosure without duplicating guidance.\n\nProvide a concise discoverable root guide or existing README section that links to canonical scopes, commands, module boundaries and constrained workflows. Avoid copying the full instructions into each package; validate discovery in a fresh-agent smoke task.',
    exceptions:
        'A small self-explanatory repository may need only a short README or standard directory structure as its discovery entrypoint; a separate agent-specific hierarchy is not intrinsically required. Standard README/package manifests and searchable existing docs can already be sufficient, without any new agent-specific file.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
