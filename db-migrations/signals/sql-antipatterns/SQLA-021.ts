import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-021.md; source-only identifier not persisted. */
const signal = {
    slug: 'recoverable-or-weakly-hashed-user-password-storage',
    name: 'Recoverable or Weakly Hashed User Password Storage',
    summary:
        'An application stores authentication passwords in a recoverable form or uses a verifier that does not adequately resist offline guessing.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A system responsible for password authentication stores plaintext, reversibly encrypted passwords, or fast general-purpose hashes instead of a purpose-built password verifier. Recovery workflows may retrieve and send the original password.',
    consequences:
        'A database, backup or key compromise can reveal reusable credentials or permit high-rate offline guesses. Recovery paths that reveal original passwords expand exposure.',
    detection:
        'Inspect account creation, login, password changes, reset flows, storage format and verifier library configuration. Use synthetic credentials, not production password extraction. Verify unique salts, appropriate algorithm and work factors, and whether any path can recover the original password. Check whether password verification is delegated to an identity provider. A column named password alone is not evidence.',
    remediation:
        "Use a maintained adaptive password hashing library (prefer Argon2id, with scrypt or policy-appropriate PBKDF2 alternatives; bcrypt may be needed for legacy compatibility). Choose current OWASP-recommended parameters and tune against service capacity, use unique salts, upgrade old hashes on successful authentication or require resets, and use expiring single-use reset tokens rather than revealing passwords. Do not log raw credentials. When retaining legacy bcrypt, check its implementation-specific password byte limit (commonly 72 bytes) and avoid silent truncation; use a supported library rather than inventing a prehashing scheme. For FIPS-governed environments, verify whether a validated PBKDF2 implementation is required. Test login, upgrade and reset compatibility without collecting real passwords. The book's salted general-purpose hash example is historical, not current guidance.",
    exceptions:
        'An application that delegates authentication and stores no user password verifier is not affected. A secret required for authenticating to an external service is a different credential-management problem, not justification for recoverable end-user login passwords. No exception for recoverable local authentication passwords.',
    supportingPublications: ['sql-antipatterns', 'source-owasp-password-storage-cheat-sheet'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
