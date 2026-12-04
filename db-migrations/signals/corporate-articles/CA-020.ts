import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-020.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-redundant-dependency-injection-parameters',
    name: 'Redundant Dependency Injection Parameters',
    summary:
        'A constructor receives both a service dependency and a value immediately derived from that same service without a separate semantic purpose.',
    source: 'ai',
    category: 'ARC',
    areas: ['cross-cutting'],
    problem:
        'During refactoring, code starts passing service_a together with value=service_a.get_value() to another constructor although the consumer can obtain the value from the already-injected service, or should receive a dedicated value abstraction instead. This duplicates one logical dependency across arguments without explaining a separate ownership or timing boundary.',
    consequences:
        '- Call sites and constructors accumulate unnecessary parameters and contradictory dependency sources.\n- Subsequent refactors must keep separately supplied values synchronized, making the architecture more brittle.',
    detection:
        "- Find constructor/function calls supplying both an object or service and a second value immediately derived from that same object. Trace both values to the consumer's actual behavioral contract and usage.\n- Determine whether the derived value is a snapshot, authorization decision, independently injected test seam, cached calculation or value captured before a state change. Check lifecycle, consistency and performance before suggesting derivation inside the callee.\n- Report only demonstrably redundant inputs that can diverge or impose maintenance work without a meaningful separate semantic requirement; parameter count alone is not evidence.\n\n**Example and decision boundary:** If a constructor receives both `client` and `endpoint = client.endpoint`, check whether the endpoint is read again later, whether `client.endpoint` can change, and whether the second argument is meant to preserve a pre-change snapshot. A potential fault exists when callers independently provide inconsistent values and the callee treats both as the same authoritative source; otherwise duplication may be merely a harmless API shape. Deriving a property inside the callee can add I/O, violate a timing guarantee or reduce test isolation, so do not recommend removing the parameter until its semantic ownership is demonstrated. Prefer APSD-004 when the broader issue is repeated caller-owned mechanical decisions, rather than the same object and its derived value being passed together.",
    remediation:
        '- Pass one cohesive dependency and derive the value inside the appropriate boundary, or model the snapshot explicitly if needed.\n- Simplify call sites after verifying behavior and timing; protect meaningful dependency contracts with focused tests.',
    exceptions:
        '- A snapshot captured before a state change, immutable value object or separate authorization context may be intentionally passed.\n- Avoid hiding expensive effects or service calls merely to remove a parameter.',
    supportingPublications: ['agent05-martinfowler-exploring-gen-ai-13-role-of-developer-skills-html-recntb'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
