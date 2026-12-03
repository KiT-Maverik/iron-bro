import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-004.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-unverified-producer-consumer-contract',
    name: 'Unverified Producer-Consumer Contract',
    summary:
        "Generated metadata or configuration passes the producer's checks but cannot be parsed or interpreted by its downstream consumer.",
    source: 'ai',
    category: 'CRS',
    areas: ['ci-cd', 'tooling'],
    problem:
        'A producer writes a release title, manifest, schema, export or event format without verifying compatibility with the consumer that will parse or act on it. In one source case, release-please emitted a title that its own later parser could not recognize.',
    consequences:
        '- Downstream tasks stall or silently ignore outputs even while upstream jobs appear successful.\n- A local format change causes pipeline failures that conventional unit checks miss.',
    detection:
        "- Identify the exact producer artifact and its real downstream consumer, including accepted format versions, character encoding, escaping and default behavior on parse failures.\n- Generate representative real artifacts at the producer boundary, then parse and execute them using the consumer's actual implementation or contract fixture. Include punctuation, whitespace, empty values, optional fields and migration/version differences where applicable.\n- Inspect how consumer rejection propagates to job status and operational observability. Confirm an actual mismatch or an unverified required boundary; a nonidentical internal representation alone is not a defect.\n- If the same root cause also makes a release job falsely green, consolidate the finding with CA-005 and explain the shared producer-consumer mismatch.",
    remediation:
        '- Use an explicit shared contract or boundary validation; add producer-to-consumer round-trip fixtures.\n- Fail or clearly flag a mismatch, and test format edge cases where parsing is lossy.',
    exceptions:
        '- Different formats at a documented adaptation boundary can be fine when the conversion is verified.\n- For the same release incident, avoid issuing both this and CA-005 as duplicate findings unless their remedies/evidence differ.',
    supportingPublications: ['source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
