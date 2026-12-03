import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'model-output-is-trusted-as-a-domain-contract-without-validation',
    name: 'Model Output Is Trusted as a Domain Contract Without Validation',
    summary:
        'An application executes or persists model-generated structured data without checking the required business invariants.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['model-integration', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A parser or structured-output schema is treated as proof that a generated identifier, amount, enum choice or state transition is semantically valid. Valid JSON can still refer to nonexistent resources or violate application rules.`,
    consequences: `Incorrect mutations, invalid records or unsafe decisions despite successful parsing.`,
    detection: `Trace generated fields from decoding to their domain sink. Identify required semantic invariants, ownership and state-transition checks. Exercise syntactically valid but incompatible values and verify rejection or safe handling. Do not report missing duplicate schema validation when the actual boundary already guarantees the invariant.

Distinguish valid JSON, schema adherence and domain validity. A provider JSON mode can guarantee syntax without guaranteeing a particular schema; validate both where required by the actual boundary.

**OWASP-specific code check:** Distinguish a parsed JSON value from a trusted domain action: inspect strict argument schemas, bound field sizes and application-side identity/invariant checks. The provider emitting structured data does not enforce resource ownership or transaction semantics.`,
    remediation: `Use provider-supported structured output where useful, validate domain invariants against trusted state before effectful use, and handle refusals or incomplete output explicitly. Keep authorization independent of model assertions.`,
    exceptions: `Display-only prose or explicitly exploratory suggestions do not require mutation-grade validation. This is semantic validity at a model-to-domain boundary, not a blanket rule requiring structured output for every response.`,
    supportingPublications: [
        'agent05-developers-guides-structured-outputs-7mwpwu',
        'agent05-docs-resources-known-limitations-aa0bbz',
        'source-owasp-aisvs-1-0',
        'source-owasp-mcp-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-openai',
    'company-mistral-ai',
    'source-owasp-aisvs-1-0',
    'source-owasp-mcp-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
