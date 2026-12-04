import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-004.md. Historical RI-OB-004 is not a database key. */
const signal = {
    slug: 'observability-distributed-operations-lack-a-reliable-correlation-identifier',
    name: 'Distributed Operations Lack a Reliable Correlation Identifier',
    summary:
        'Requests crossing multiple workers and services cannot be reconstructed because consequential logs or traces omit transferable operation identity.',
    source: 'ai',
    category: SignalCategoryCode.OBS,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A multi-step business action spans services, callbacks, queues or asynchronous workers but records cannot be joined to one logical request or transaction. Similar errors from concurrent customers become indistinguishable during troubleshooting.',
    consequences:
        '- Incident diagnosis requires guessing temporal coincidences across unrelated logs and may misattribute failures.\n- Partial execution and duplicated operations are harder to distinguish when a request spans multiple components.',
    detection:
        '**Executable version and instance attribution (Secure by Design, Chapter 13):** For a consequential failure spanning multiple deployed versions or instances, check whether the correlated event also identifies the emitting service, effective release/build version and instance or workload identity. A transaction ID alone may show which services participated but not which buggy rollout executed a step. Verify that existing tracing/resource attributes already supply this without duplicating every field; avoid logging secrets or treating semantic version numbers as sufficient instance identity.\n\n- Trace one representative transaction across ingress, remote calls, queue messages, workers and logs. Check stable request/trace/correlation IDs, propagation through asynchronous boundaries and how retries retain or link identities.\n- Try to reconstruct a failed operation from available logs/traces alone under concurrent load. Check whether tracing infrastructure already supplies sufficient correlation without duplicating fields in all log messages.\n- Do not require personally identifying user/session IDs for correlation. Arbitrary opaque IDs are usually safer.',
    remediation:
        '- Generate or accept a safe operation correlation identifier at the appropriate boundary; propagate it to child spans, queue metadata and event/log fields without exposing secrets.\n- Use a standard trace context where available and document retry/child-operation relations. Sample appropriately while preserving critical diagnostics.',
    exceptions:
        '- Single-process atomic operations with sufficient native tracing or low consequence may not need an additional custom correlation field.',
    supportingPublications: ['secure-by-design', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e', 'secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
