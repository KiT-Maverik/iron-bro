import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-005.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-angular-angular-sanitization-bypass-accepts-untrusted-values",
    "name": "Angular Sanitization Bypass Accepts Untrusted Values",
    "summary": "Angular security-trust bypass APIs mark attacker-controlled content as safe without a verified trust boundary.",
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
    "problem": "Code passes URL, HTML, style or resource data derived from untrusted inputs into `DomSanitizer.bypassSecurityTrust...` without verifying that the content is actually trusted for the target security context. The API intentionally bypasses Angular's protective sanitation, so the source and transformation chain are security-critical.",
    "consequences": "Injected HTML, script-capable resources or malicious URLs may reach sensitive browser sinks and create cross-site scripting or related client-side vulnerabilities. The exact exploitability depends on the binding context and data flow.",
    "detection": "Find `bypassSecurityTrustHtml`, `bypassSecurityTrustUrl`, `bypassSecurityTrustResourceUrl` and related methods. Trace each argument backward through API responses, user input, storage, server controls and validation. Determine whether hostile values can reach the sink and whether a safer Angular binding/sanitization path exists. Presence of a bypass alone is a review trigger, not proof of exploitable XSS.",
    "remediation": "Prefer ordinary Angular bindings and built-in contextual sanitization where possible. For unavoidable trusted content, keep the trust decision narrowly scoped, verify or constrain sources (for example, an explicit allowlist for resource endpoints) before bypass, and document the security invariant. Add tests with hostile values and review server-side provenance; never assume a TypeScript cast makes content safe.",
    "exceptions": "Some integrations require a narrowly audited bypass for content guaranteed by a trusted source and carefully constrained to its sink. Do not recommend stripping functionality solely because a security-sensitive API exists; inspect the actual trust boundary.",
    "supportingPublications": [
        "angular-best-practices-security"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
