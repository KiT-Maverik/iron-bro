import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-021.md. No database-managed fields. */
const signal = {
    slug: 'rolling-release-reuses-mutable-static-asset-urls',
    name: 'Rolling Release Reuses Mutable Static Asset URLs',
    summary:
        'Old and new application versions reference the same static asset address although the asset contents become incompatible during a rolling deployment.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['frontend', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'HTML or application code released at different times loads CSS, JavaScript, templates, schemas or images through a shared mutable URL. When the asset is overwritten for version N+1 while users or servers still run N, the old application receives an incompatible new resource.',
    consequences:
        '- Partial rollouts break older pages, bundles or sessions despite healthy backend instances.\n- CDN/browser caches and rollback can produce hard-to-reproduce mixed-version rendering or script errors.',
    detection:
        '- Inspect build outputs, HTML asset references, CDN/cache policies and deploy/rollback steps. Determine whether file bytes at a URL change across overlapping releases and whether consumers are compatible.\n- Exercise an N/N+1 overlap or rollback with cached N HTML and N+1 assets; check browser/network error reports and whether immutable hashed/versioned assets remain available long enough.\n- Do not require literal version directories when content-hash filenames, immutable object URLs, atomic package delivery or proven backward compatibility already prevent mixed-version assets.',
    remediation:
        '- Publish changed static resources at immutable content-addressed or versioned URLs and retain referenced older assets for the required overlap/rollback window.\n- Coordinate asset publication before new HTML/routes, defer cleanup until all supported clients no longer reference old assets, and test old/new mixtures.',
    exceptions:
        '- Deliberately mutable assets with fully backward-compatible contracts or atomic client-delivered packages can be safe without per-release filenames.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
