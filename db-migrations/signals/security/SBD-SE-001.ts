import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/SBD-SE-001.md, not a verified production incident. */
const signal = {
    slug: 'security-untrusted-xml-entity-expansion-without-effective-resource-boundaries',
    name: 'Untrusted XML Entity Expansion Without Effective Resource Boundaries',
    summary:
        'An XML ingestion path permits attacker-influenced entity expansion without effective parser, expansion, and aggregate resource limits.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An application parses XML that can be influenced by an untrusted sender while enabling internal DTD/entity expansion, or relies on a parser's assumed defaults without checking its effective resource restrictions. A compact request can expand to an enormous in-memory representation (the _Billion Laughs_ mechanism) even when the original byte length is small. Per-request body-size limits alone do not bound expanded content, total CPU work, or aggregate concurrent parsing.\n\nThe inspectable design decision is **unbounded or insufficiently bounded interpretation of untrusted structured input**, not a particular parser vulnerability or the existence of XML.",
    consequences:
        "- Memory/CPU exhaustion can block unrelated requests, crash an ingestion worker, or cause cascading service unavailability.\n- Parser upgrades or runtime configuration changes can silently re-enable dangerous processing if the application assumes a safe default.\n- Concurrent individually bounded requests can still exceed the service's aggregate resource budget.",
    detection:
        '1. Trace each externally reachable XML ingestion path to its actual parser and effective configuration, including DTD, internal entity expansion, external entity resolution, expansion count/size limits, depth, parser version and wrapper-library defaults.\n2. Establish what XML features are contractually required. Check whether the system prohibits unneeded DTD/entity features or constrains the features it must retain. Distinguish an internal-entity expansion DoS from external-entity file/URL access; they may require separate defenses.\n3. Trace limits at **each layer**: compressed and raw request size, expanded representation, CPU/memory/time, concurrency/queue budget and process isolation. A simple byte-length limit or one worker memory ceiling is insufficient evidence of an aggregate bound.\n4. Look for controlled negative tests using small, recursively expanding XML and large nested inputs; confirm that dangerous input is rejected or processing stops _within_ the intended budget. Run tests in an isolated, resource-limited environment, never by attacking production.\n5. Report only a reachable path with inadequate effective safeguards or a defensible evidence gap. Do not conclude vulnerability solely because the code invokes an XML parser; the runtime or gateway may already enforce equivalent limits.',
    remediation:
        'Disable DTD and entity expansion where the domain does not require them, using supported secure parser settings and verified runtime versions. Where entities are necessary, impose explicit expansion, input, work and aggregate concurrency limits; use bounded streaming, cancellation and isolation to prevent one payload from exhausting the service. Validate lexical/syntactic restrictions when they genuinely reduce exposed XML features, but do not treat an extra scan as a substitute for secure parsing. Test the configured parser after upgrades and verify limits under concurrent load.',
    exceptions:
        "Trusted, tightly controlled documents and parsers with verified built-in limits may not require additional custom scanning. A service that intentionally supports DTD/entity features can be safe with effective isolation and quotas; blanket disabling would break legitimate contracts. The book's illustrative SAX scanner is not a mandatory implementation pattern.",
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
