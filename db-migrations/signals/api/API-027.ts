import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-027.md; no database-generated identities. */
const signal = {
    slug: 'unicode-equivalent-resource-identifiers-bypass-canonical-identity',
    name: 'Unicode-Equivalent Resource Identifiers Bypass Canonical Identity',
    summary:
        'Two canonically equivalent Unicode strings are accepted as different identifiers despite the domain treating them as the same resource.',
    source: 'ai',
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
        'A service stores or checks identifiers using raw code-point sequences without a canonicalization policy while another service, client or user-facing lookup normalizes them. Visually equivalent names can create duplicate resources or evade checks for already existing identifiers.',
    consequences:
        '- Duplicate or ambiguously addressable resources undermine uniqueness and reference integrity.\n- Security checks, allowlists or ownership mappings can disagree about which resource an identifier denotes.',
    detection:
        "- Establish the domain's identifier equality rule and whether Unicode identifiers are permitted; identify validation and normalization order at create, lookup, authorization and uniqueness enforcement.\n- Use controlled canonically equivalent composed and decomposed strings; compare whether creation and lookup select the same logical resource, including database collation behavior.\n- Distinguish Unicode canonical equivalence from confusable glyph attacks or case-insensitive matching; do not require normalization of opaque binary identifiers or mandate rejecting all Unicode.",
    remediation:
        '- Define and enforce a single canonical identity representation at trusted boundaries and storage constraints, usually using appropriate Unicode normalization or a restricted identifier alphabet.\n- Ensure lookups, uniqueness checks and authorization use the same equality semantics and plan migrations for existing colliding records.',
    exceptions:
        '- Opaque identifiers may intentionally use byte-exact identity with a documented contract and clients that never normalize.',
    supportingPublications: ['google-aip-210', 'google-aip-122'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
