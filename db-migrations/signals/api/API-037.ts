import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-037.md; authored source stays frozen. */
const signal = {
    slug: 'api-contract-depends-on-mutable-external-schema-reference',
    name: 'API Contract Depends on Mutable External Schema Reference',
    summary:
        'Published API schemas import nonversioned remote fragments whose later changes silently alter the effective contract.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An OpenAPI/JSON Schema document uses a remote `$ref` that points to a mutable branch, document or endpoint without a pinned version. A downstream build, code generator or verifier resolves it later and receives a different schema without any revision to the API's own source.",
    consequences:
        '- Generated clients or runtime validators become incompatible with a deployed implementation without an intentional contract release.\n- Reproducibility of historical builds and compatibility checks is lost when an external reference changes or disappears.',
    detection:
        '- Inspect external schema references in public API definitions and how build and publication tooling resolve them. Verify whether referenced URLs are content-addressed, immutable versions or mutable moving targets.\n- Resolve the same referenced version at two build points, or inspect its revision history, and confirm that an external change can silently alter generated contract behavior. Check whether the artifact is bundled/locked before publication.\n- Do not report remote references as defective solely because they are remote; immutable, signed or version-pinned references and reproducibly bundled artifacts are valid.',
    remediation:
        '- Bundle required schemas with the published contract or pin references to immutable versioned artifacts; maintain a controlled release process for shared definitions.\n- Validate the effective resolved schema and lock/build it alongside the API implementation and consumer compatibility tests.',
    exceptions:
        '- A deliberately live reference can be acceptable in nonauthoritative examples or explicitly dynamic discovery protocols whose clients are designed to tolerate schema evolution.',
    supportingPublications: ['zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
