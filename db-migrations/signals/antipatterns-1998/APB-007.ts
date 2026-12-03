import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/antipatterns-1998/APB-007.md; source document remains immutable. */
const signal = {
    slug: 'unfocused-multipurpose-interface-imposes-unrelated-consumer-obligations',
    name: 'Unfocused Multipurpose Interface Imposes Unrelated Consumer Obligations',
    summary:
        'One public service or class contract accumulates unrelated operations and options so callers must navigate or depend on capabilities outside their actual responsibility.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api'],
    architectureStyles: [],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An externally consumed class, service or package interface exposes a broad mixture of unrelated capabilities or speculative variants. Consumers that need one coherent operation are forced to understand, initialize or depend on options and types from unrelated use cases; changes to independent features repeatedly alter the same public contract. The defect is **ineffective responsibility and consumer segregation**, not merely a large method count.',
    consequences:
        '- Simple clients face complex setup, invalid option combinations and unrelated dependency/compatibility obligations.\n- Public interface evolution and testing require more coordination than the underlying distinct capabilities warrant.\n- Unrelated policies become coupled behind an apparent universal abstraction, discouraging focused ownership.',
    detection:
        "1. Identify a significant public interface and group operations by real consumers, reasons to change, required dependencies, invariants and available feature subsets.\n2. Verify that independent consumer groups use disjoint capabilities yet are forced to import or initialize unrelated features, and that the interface's breadth causes measurable maintenance or compatibility friction. Examine releases, consumers and actual use; raw size alone is insufficient.\n3. Check whether a cohesive administrative facade, protocol standard, intentional all-in-one SDK or highly flexible product interface is justified.\n4. Distinguish from AR-017 (unintended _export_ of internal helpers), AR-005 (monolithic implementation), AR-010 (speculative functionality) and RG-CS-002 (large class). Do not report the same overbroad contract under several signals.",
    remediation:
        "Define purposeful capability boundaries, client-specific interfaces or narrower profiles while retaining a safe migration path for supported consumers. Remove truly speculative entries; separate independently changing responsibilities when it reduces obligations, not simply to create more files. When a broad public standard cannot be altered, document a supported usage profile defining the necessary subset, parameter combinations, call ordering and error behavior. Preserve backward compatibility where contractually required, and verify each consumer's relevant subset with targeted contract tests.",
    exceptions:
        'A broad facade can offer substantial usability and stability benefits, and mature platform APIs legitimately expose many unrelated operations through discoverable namespaces. Some interoperation standards require wide contracts. Do not create arbitrary interfaces without evidence of practical consumer or change coupling.',
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
