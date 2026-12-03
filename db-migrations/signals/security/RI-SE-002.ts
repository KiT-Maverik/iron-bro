import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/RI-SE-002.md, not a verified production incident. */
const signal = {
    slug: 'security-application-process-retains-unnecessary-administrative-privileges',
    name: 'Application Process Retains Unnecessary Administrative Privileges',
    summary:
        'A production service retains root, Administrator or broad service-account rights for work that does not require them.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['infrastructure', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A web server, application worker or similar production process runs throughout its lifetime with filesystem, host or account permissions greatly exceeding its actual tasks. An initial privileged bootstrap step becomes permanent runtime authority or several unrelated services share an overprivileged identity.',
    consequences:
        '- A vulnerability in a public application path can provide administrative access to unrelated files, processes or host services.\n- Shared service identities expand blast radius and hinder attribution of operational actions.',
    detection:
        '- Review Dockerfile `USER`, container securityContext/capabilities, service unit identities, Windows service accounts, IAM/RBAC, filesystem ACLs and required runtime operations.\n- Verify the actual privileges needed for binding sockets, loading secrets, writing temporary files and accessing dependencies; distinguish privilege only during controlled bootstrap from privilege retained during request processing.\n- Do not flag root _inside_ a properly isolated container without assessing real capabilities/host mappings, and do not claim host-root exploitability from UID alone.',
    remediation:
        '- Run services with a dedicated least-privileged identity; drop unnecessary capabilities, apply scoped resource access and separate bootstrap from serving where supported.\n- Use appropriate socket activation, port forwarding, privileged helpers or other supported mechanisms for rare privileged startup requirements. Test file ownership and deployment lifecycle after changes.',
    exceptions:
        '- Certain host-management agents and narrowly scoped bootstrap components legitimately require elevated access; isolate and audit the privileged operations instead of prohibiting them categorically.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
