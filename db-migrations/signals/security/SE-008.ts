import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-008.md. Database identities are server-owned. */
const signal = {
    slug: 'security-committed-secrets',
    name: 'Committed Secrets',
    summary: 'Credentials or other secrets are committed to source control and require revocation or rotation.',
    source: 'human',
    category: SignalCategoryCode.SEC,
    areas: ['repository', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A real secret capable of granting access or signing privileged operations is present in tracked source files, configuration, test fixtures or Git history without an explicitly approved, cryptographically protected secret-distribution contract. Deleting the value in a later commit does not retract it from clones, caches or artifact mirrors. Distinguish live secrets from illustrative placeholders and deliberately encrypted ciphertext whose decryption keys are independently controlled.',
    consequences:
        '- Anyone with access to the relevant revision or mirror may copy and reuse a valid credential, including after the working-tree file has been cleaned.\n- Leaked keys may authorize data access, resource consumption, impersonation or signing until revoked, expired or restricted; a history rewrite alone cannot invalidate them.\n- Long-lived shared credentials make it difficult to identify and contain which deployment or actor used the exposed value.',
    detection:
        '1. Run authorized secret detection against tracked files, representative history, checked-in deployment values and relevant generated fixtures; respect repository access boundaries and do not expose candidate values in findings or CI logs.\n2. Verify whether each match is a real credential using safe metadata, format, issuance context or owner confirmation. Never test a discovered key by logging into an external system without permission.\n3. Establish whether the secret is still usable, what audience can reach the relevant commits/artifacts, and whether an independent key-management or encryption scheme renders the committed material unusable by itself.\n4. Report the affected path/commit range and exposure class with redacted evidence. Synthetic documented examples, public identifiers and encrypted blobs without committed key material are not automatically leaks.',
    remediation:
        'Revoke or rotate exposed credentials at the issuer first, then deploy replacements via a managed secret channel, environment injection or approved encrypted configuration. Audit access and downstream artifacts as warranted, narrow scopes and lifetimes, and add repository/history scanning safeguards. Removing the value or rewriting history can reduce future exposure, but does **not** replace revocation, and rewriting shared history requires coordination.',
    exceptions:
        '- Explicitly fake credentials, non-secret public identifiers and purpose-built test keys that cannot authorize real resources are not findings.\n- Versioned encrypted secrets may be acceptable when the encryption/decryption contract is reviewed and usable keys are controlled outside the repository.\n- A publicly distributed example certificate or test-only private key is not equivalent to an active production identity; confirm actual capability before asserting compromise.',
    supportingPublications: ['secure-by-design', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design', 'release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
