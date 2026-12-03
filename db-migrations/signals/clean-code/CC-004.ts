import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-004.md; database identity is allocated on import. */
const signal = {
    slug: 'unstructured-embedded-language-mixing',
    name: 'Unstructured Embedded-Language Mixing',
    summary:
        'Several embedded languages share a source file without clear boundaries, making parsing, security or ownership harder to reason about.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['frontend', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A source file intertwines executable syntax, markup, styling, query text, templates or configuration through ad-hoc concatenation and language switches that obscure how each fragment is parsed and escaped. The failure mode is **unclear cross-language boundaries and ownership**, not simply the presence of two languages in one file.',
    consequences:
        '- Reviewers may overlook injection, escaping and encoding errors at language transitions.\n- Independent validation, syntax checking and reuse of embedded fragments become difficult.\n- Large mixed blocks increase context required to reason about a small change.',
    detection:
        'Find files with substantial nested or concatenated language fragments. Examine whether each fragment has a well-defined parser, embedding contract, syntax highlighting/type checking and context-appropriate escaping. Trace how external values cross boundaries. **Confirm** material cognitive or correctness cost before flagging. Standard JSX, TSX, Vue single-file components, Svelte, Astro or tagged-template SQL are not inherently smelly; check the actual tooling and separation.\n\n**Confirming evidence:** Identify a specific language boundary with broken parsing, unsafe escaping, unvalidated data interpolation or ambiguous independent ownership, or demonstrate a change that cannot be reviewed or tested reliably because unrelated embedded fragments are entangled. A concatenated query containing untrusted data without parameter binding is concrete evidence; a supported SQL tagged template, short JSX component or framework-standard single-file component is not. If the observation is only the presence of several syntaxes or file length, **withhold the finding**. For a demonstrated injection issue, prefer the specific security signal rather than an extra style finding.',
    remediation:
        'Move independently maintained large fragments to dedicated modules or assets when that restores clear validation and ownership. Prefer structured builders, parameterized SQL, safe template engines, explicit adapters and well-supported language-aware tooling. Where co-location improves comprehension, retain it while making the embedded boundary and escaping explicit.',
    exceptions:
        'Framework-standard component files, well-typed embedded DSLs, small localized templates and tightly coupled presentation fragments may be clearest together. Multiple syntaxes alone should never trigger a finding.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
