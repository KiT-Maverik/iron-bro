import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-004.md; original historical ID TY-004. */
const signal = {
    slug: 'schema-type-duplication',
    name: 'Schema-Type Duplication',
    summary: 'Runtime schemas and static types represent the same contract but are independently maintained.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A repository hand-maintains both a runtime validator (for example Zod, JSON Schema or a hand-written parser) and a separate static type/interface intended to describe precisely the same producer-consumer boundary. Editing one definition does not mechanically update or check the other, so both may remain individually valid while contradicting each other. Distinct public and internal representations are not duplication unless they claim to be the same contract.',
    consequences:
        'The compiler can accept values that the runtime validator rejects, or consumers can rely on fields the parser no longer returns. Changes require parallel edits and reviews; missed synchronization produces integration failures and unnecessary defensive assertions.',
    detection:
        'Find the runtime parsing/validation schema and the TypeScript type or generated declaration used for the same inbound or outbound data. Compare requiredness, nullability, discriminators, enums, nested fields and unknown-key policy. Trace how each is produced and updated. Demonstrate a concrete value accepted by one and rejected by the other, or show that neither definition is generated/derived and that changes rely on manual synchronization. Check whether `z.infer`, an OpenAPI/JSON-schema generator, code generation or a shared source already guarantees parity. Flag only equivalent independently maintained contracts; a deliberate validation boundary narrower than an internal domain type is legitimate. This overlaps the broader duplicated-contract signal AR-015, so report the underlying divergence once.',
    remediation:
        'Make one representation canonical and derive the other where feasible: infer TypeScript types from runtime schemas, generate validators from contract specifications, or generate both from an external protocol schema. Preserve documented wire compatibility and separately model truly distinct input/output/domain types. Add a focused positive/negative parity test for non-generated edge cases and verify that changed fields propagate consistently through consumers.',
    exceptions:
        'Internal domain types and intentionally narrower public input schemas represent different trust boundaries. Generated clients, legacy wire protocols and independently owned systems may require separate definitions with explicit compatibility tests. Avoid invasive type-generation infrastructure when a small stable contract is already safely enforced.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
