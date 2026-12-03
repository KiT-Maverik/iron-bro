import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-031.md; authored source stays frozen. */
const signal = {
    slug: 'financial-amount-representation-loses-exact-decimal-semantics',
    name: 'Financial Amount Representation Loses Exact Decimal Semantics',
    summary:
        'A monetary API contract loses required precision, currency scale or rounding semantics at serialization and consumption boundaries.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An API defines or transports authoritative monetary values without an enforceable representation and currency/scale contract. For example, a high-precision decimal or minor-unit integer crosses a JSON-to-binary-floating-point conversion in a client or gateway, or a consumer interprets a currency amount at the wrong scale. Even when server-side arithmetic is correct, the value read, signed, persisted or applied by another component can differ from the value actually sent.',
    consequences:
        '- A payment, invoice, tax calculation or ledger integration can authorize or persist a different amount than the producing service intended.\n- Older or cross-language clients may lose integer precision, silently round decimal values or assume a universal minor-unit scale, causing mismatched balances or reconciliation failures.',
    detection:
        "- Locate monetary amounts crossing an HTTP, JSON, SDK, message or database serialization boundary. Establish the documented currency, scale, rounding and maximum-magnitude contract on both sides.\n- Trace the original value through serializer, transport, parser, runtime numeric type and subsequent business operation. Exercise fractional values, large minor-unit integers above a consumer's exact integer range, currencies with differing fractional units and round-trip read/write; compare with the intended exact amount.\n- Confirm an observable or credible boundary mismatch instead of treating every JSON number or floating-point use as automatically defective. A JSON number consumed by a decimal-capable parser can be correct; the value must actually lose required semantics.\n- Distinguish this API-boundary issue from CC-015 (general imprecise arithmetic and money computations in PR #31). If the same root defect is solely arithmetic/storage, use CC-015; do not issue both findings. API-026 covers physical quantity-unit mismatches rather than monetary transport semantics.",
    remediation:
        "- Define the API's authoritative monetary representation, including currency, scale, rounding policy and accepted range. Choose a decimal-preserving wire format or validated integer-minor-unit representation with an explicit scale/currency contract; ensure all consumers parse it without loss.\n- Keep arithmetic in appropriate decimal/fixed-point types after decoding, and reject unsafe conversions rather than silently rounding authoritative amounts. For existing clients, version or negotiate representation changes where needed.\n- Add cross-language contract tests that round-trip boundary values and verify actual persisted/authorized amounts, including non-two-decimal currencies and large amounts.",
    exceptions:
        '- Deliberately approximate financial projections or display-only estimates may use a documented error tolerance; this signal concerns authoritative financial values.\n- A numeric JSON representation can be fully suitable when the end-to-end decoder, magnitude and rounding contract preserve the required exact amount.',
    supportingPublications: ['secure-by-design', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando', 'secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
