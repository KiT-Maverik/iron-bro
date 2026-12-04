import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-009.md. Database identities are server-owned. */
const signal = {
    slug: 'security-overly-permissive-cors-configuration',
    name: 'Overly Permissive CORS Configuration',
    summary: 'Development-wide cross-origin access stays enabled without appropriate production policy.',
    source: 'human',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Effective production CORS settings allow cross-origin access beyond the intended API audience, including when permissive development settings persist after deployment.',
    consequences: '- Browsers can read cross-origin responses beyond the intended trust arrangement.',
    detection:
        'Inspect effective production CORS policies, including environment overrides, allowed origins, credential handling, methods and headers. Compare with the intended browser-client audience and sensitivity of responses. A permissive development policy alone is not a production defect; establish whether it reaches deployment and is unjustified there.',
    remediation:
        'Define environment-specific policies and explicitly justify broad public access where needed. Keep authentication, authorization and other applicable request protections independent of CORS. See [Microsoft CORS guidance](https://learn.microsoft.com/en-us/aspnet/core/security/cors) for an ecosystem-specific example.',
    exceptions:
        'Public noncredentialed APIs may intentionally allow broad cross-origin reads; CORS is not authentication.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
