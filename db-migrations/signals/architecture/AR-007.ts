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
    problem: `The repository contains several plausible implementations of a recurring operation, but its entrypoints, examples and guidance do not reveal which one reflects the supported current contract. An agent starting a comparable feature can reasonably copy a deprecated, atypical or incomplete variant instead of the maintained reference; absence of a reference matters only where that ambiguity is real.`,
    consequences: `A new implementation can replicate obsolete validation, routing, dependency access or testing conventions, creating incompatible behavior and additional maintenance paths. Reviewers must repeatedly rediscover the intended design, and future agents can amplify the divergence.`,
    detection: `Pick two or three representative, routinely added entities or features. Starting with the same public repository entrypoints available to a new contributor, search applicable documentation, package examples, tests and existing code. Identify which examples are current, which are exceptions, and how that status is communicated. Compare actual interfaces and behavior and demonstrate a plausible wrong choice that would impose a contract or maintenance cost. Check whether a reliable generated scaffold, lint rule, architecture test or clearly maintained module already communicates the convention. A missing 'examples' folder or a short README is not sufficient proof.`,
    remediation: `Mark one or a small number of existing, maintained implementations as authoritative through nearby docs, links from contribution guidance, or a tested scaffold. State relevant applicability and exceptions; retire or label obsolete examples. Keep links synchronized with refactors and use targeted checks or focused examples where recurring mistakes justify them. Do not create a parallel reference implementation solely for documentation.`,
    exceptions: `A small project with one obvious implementation or a framework that enforces conventions may have no need for explicit examples. Legitimately different domains, runtimes or migration stages can require different documented references. A reference with no owner or verification may cause more confusion than no reference.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
