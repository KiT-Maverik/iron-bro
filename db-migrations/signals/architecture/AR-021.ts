import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'uncontrolled-wildcard-exports',
    name: 'Uncontrolled Wildcard Exports',
    summary:
        'Wildcard exports unintentionally widen a supported package API when exposed entrypoints re-export internal symbols.',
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
    problem: `A newly added internal symbol can become importable through a reachable public barrel without an explicit public API decision.`,
    consequences: `- Ordinary internal additions silently expand a supported public interface.`,
    detection: `Trace \`export *\` barrels and wildcard package export mappings to actual package entrypoints and configured public exports. Distinguish wildcard symbol re-exports from wildcard subpath exposure. Confirm which private symbols become importable by consumers; exclude barrels not reachable through supported package boundaries.

Distinction: This is an unintended package API expansion specifically through a public wildcard/barrel export.`,
    remediation: `Curate supported public entrypoints and explicitly expose intended symbols or subpaths. Internal barrels can remain internal. Avoid wildcard mappings that unintentionally expose private modules.`,
    exceptions: `Wildcard barrels are legitimate when their reachable symbols are deliberately public, or when the barrels remain internal and do not widen the supported package surface.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
