import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/RI-SE-003.md, not a verified production incident. */
const signal = {
    slug: 'security-production-credentials-packaged-with-deployable-application-artifacts',
    name: 'Production Credentials Packaged with Deployable Application Artifacts',
    summary:
        'Environment-specific production secrets are distributed with code or installation bundles that are routinely copied, backed up or shared.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['infrastructure', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Credentials, tokens or private keys are embedded in application installation trees, release archives, container images, support packages or readable environment-specific files that can be copied as ordinary build artifacts. Legitimate operational diagnostics, restoration or promotion of the package may then expose production credentials to unintended recipients.',
    consequences:
        '- Support bundles, replicated images or rollback archives can distribute live credentials and enlarge the access surface well beyond intended operators.\n- Secret rotation, environment separation and incident response become harder when the secret is coupled to an immutable artifact.',
    detection:
        '- Inspect build/release packaging, container layers, support-bundle scripts, deployment manifests, secret mounts and access permissions; identify whether **actual** production values (not placeholders) are copied into broadly accessible artifacts.\n- Check secret delivery at runtime, access controls and whether logs, backups or diagnostics include the same configuration files. Do not infer a secret is compromised solely because an application _uses_ one or a private secret mount lives under the application filesystem.\n- Separate this risk from SE-008 (secrets committed to version control): credentials can be absent from Git yet leak through release/support bundles.',
    remediation:
        '- Keep secrets outside ordinary artifacts; inject via a restricted runtime secret store/mount or equivalent platform facility, protect backup/diagnostic collection and ensure appropriate permissions.\n- Remove credentials from distributable images/archives and rotate any values confirmed exposed, while preserving authorized restoration and startup behavior.',
    exceptions:
        '- Trusted encrypted distribution with controlled recipients and keys can be a deliberate deployment design; decide based on effective access, auditability and threat model.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
