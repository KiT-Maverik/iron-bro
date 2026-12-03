import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'missing-canonical-implementation-examples',
    name: 'Missing Canonical Implementation Examples',
    summary: 'Agents cannot identify which existing implementation is an authoritative pattern to follow.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['repository', 'documentation'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The repository does not identify authoritative implementation examples for new work.`,
    consequences: `- Agents copy an outdated or exceptional implementation as a default.`,
    detection: `For a representative new entity, determine whether an agent can locate a maintained reference implementation and distinguish it from exceptional or legacy examples.`,
    remediation: `Point to maintained representative implementations instead of elaborating huge procedural prompts.`,
    exceptions: `A simple unique implementation may be self-evident.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
