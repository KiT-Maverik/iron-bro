import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-017.md. Historical DB-017 is not a database key. */
const signal = {
    slug: 'database-independent-domain-attributes-hidden-in-encoded-fields',
    name: 'Independent Domain Attributes Hidden in Encoded Fields',
    summary:
        'A composite identifier or opaque payload contains separately meaningful attributes that application code must repeatedly parse or reconstruct to enforce domain requirements.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Code relies on parts of a stored scalar to represent independent business concepts, such as a branch code encoded at fixed offsets inside a customer identifier. When those concepts require their own filtering, relationships, constraints, or updates, every consumer must reproduce parsing rules and changes to the encoding can silently alter business semantics.',
    consequences:
        '- Repeated parsing creates incompatible interpretations and brittle queries.\n- Domain constraints and relationships cannot be reliably enforced on the intended attribute.\n- Encoding changes can require unrelated consumer rewrites and data migrations.',
    detection:
        'Locate substring/offset/regex parsing of persistent IDs or structured column contents in query predicates, validators and joins. Determine whether extracted parts are separately meaningful **and** independently queried, validated, or referenced. Check whether generated columns, indexes, database constraints or a canonical parsing boundary already provide the required contract. SQLA-001 covers delimited collections; DB-015 covers unrelated meanings sharing one slot. Report the actual mechanism once.\n\n**Structured payload check:** Confirm that application/database logic must independently address fields inside a stored XML/JSON/LOB and that this creates material parsing, constraint or query problems. An opaque document consumed as a whole can be simpler and correct; decomposing it creates joins and conversion overhead.',
    remediation:
        'Where independent semantics matter, model or expose each relevant attribute explicitly, with constraints and relational references if appropriate. For immutable externally defined identifiers, retain the canonical encoded form and use a validated derived/generated projection when needed. Verify equivalence and historical edge cases during migration.',
    exceptions:
        'Standardized routing/account identifiers, opaque tokens, complete JSON documents and external wire formats can appropriately stay encoded. Occasional display parsing is not a defect; some databases support robust constraints and indexes on structured or generated fields without schema decomposition.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
