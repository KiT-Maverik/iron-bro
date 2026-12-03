import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'excessive-package-entry-points',
    name: 'Excessive Package Entry Points',
    summary: 'Packages add numerous public subpath entries without distinct justified responsibilities.',
    source: 'human',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A package exposes numerous subpath entrypoints without distinct consumer needs.`,
    consequences: `- Consumers become coupled to incidental layout and API support costs increase.`,
    detection: `Inspect package exports; justify each public entry by separate responsibility or runtime boundary.

List each package subpath export and its distinct justified consumer/runtime contract.

Distinction: This is proliferation of public package subpaths without distinct consumer contracts; the number alone is not enough.`,
    remediation: `Prefer a coherent primary entrypoint when consumer needs are shared. Retain additional entrypoints only when they serve distinct justified contracts, such as environment separation or intentionally independent modules.`,
    exceptions: `Separate server/client or build/runtime entrypoints can be necessary, as can independently consumable modules with genuine loading or dependency-isolation requirements. A single entrypoint is not a universal requirement.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
