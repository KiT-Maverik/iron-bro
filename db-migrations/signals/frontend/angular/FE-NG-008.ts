import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-008.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-angular-angular-direct-dom-sink-receives-untrusted-content",
    "name": "Angular Direct DOM Sink Receives Untrusted Content",
    "summary": "Untrusted HTML, URL or other injection-capable data reaches an imperative DOM API without the sanitization Angular template bindings would provide.",
    "source": "ai",
    "category": "SEC",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "angular"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An Angular component, directive or third-party adapter inserts untrusted content using `ElementRef.nativeElement`, `document`, or another direct DOM sink. Such browser APIs do not automatically apply Angular's template-level contextual sanitization. Assigning to risky sinks such as `innerHTML` is materially different from assigning harmless text with `textContent`.",
    "consequences": "If attacker-controlled data reaches an executable or injection-capable sink, it can create cross-site scripting or malicious navigation. The severity depends on the sink, its browser context, Trusted Types policy and provenance of the data.",
    "detection": "Trace values from routes, requests, messages, user content and storage into direct DOM assignments and third-party DOM APIs. Identify the *exact sink* and whether it performs escaping, trustworthy sanitization or enforces Trusted Types. Confirm an attacker-controllable input and missing relevant protection before reporting an exploitable vulnerability. FE-NG-005 concerns `bypassSecurityTrust...` marking content safe; report one finding unless there are distinct unsafe flows.",
    "remediation": "Prefer Angular interpolation and template/property binding for supported UI work. For plain text, write with a text-safe API; for unavoidable rich HTML or other sensitive sinks, apply a context-appropriate trusted sanitizer and enforce a clear allowlist/trust boundary, using `DomSanitizer.sanitize` and the applicable `SecurityContext` only where its semantics fit the sink. Consider Trusted Types and CSP as defense in depth. Test hostile payloads instead of assuming a cast or a framework import makes the sink safe.",
    "exceptions": "Direct DOM access for focus, measurements and text-safe operations is not automatically unsafe. Carefully audited integrations with trusted static content, suitable sanitization or effective browser policies may be acceptable. Do not report a security vulnerability from an `ElementRef` reference alone.",
    "supportingPublications": [
        "angular-best-practices-security"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
