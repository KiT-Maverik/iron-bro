---
id: FE-NG-005
name: 'Angular Sanitization Bypass Accepts Untrusted Values'
summary: 'Angular security-trust bypass APIs mark attacker-controlled content as safe without a verified trust boundary.'
source: ai
categories: ['frontend', 'code-quality', 'security']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Angular — Security best practices'
      link: https://angular.dev/best-practices/security
reporter: null
---

# Angular Sanitization Bypass Accepts Untrusted Values

## Problem

Code passes URL, HTML, style or resource data derived from untrusted inputs into `DomSanitizer.bypassSecurityTrust...` without verifying that the content is actually trusted for the target security context. The API intentionally bypasses Angular's protective sanitation, so the source and transformation chain are security-critical.

## Consequences

Injected HTML, script-capable resources or malicious URLs may reach sensitive browser sinks and create cross-site scripting or related client-side vulnerabilities. The exact exploitability depends on the binding context and data flow.

## Detection

Find `bypassSecurityTrustHtml`, `bypassSecurityTrustUrl`, `bypassSecurityTrustResourceUrl` and related methods. Trace each argument backward through API responses, user input, storage, server controls and validation. Determine whether hostile values can reach the sink and whether a safer Angular binding/sanitization path exists. Presence of a bypass alone is a review trigger, not proof of exploitable XSS.

## Remediation

Prefer ordinary Angular bindings and built-in contextual sanitization where possible. For unavoidable trusted content, keep the trust decision narrowly scoped, verify or constrain sources (for example, an explicit allowlist for resource endpoints) before bypass, and document the security invariant. Add tests with hostile values and review server-side provenance; never assume a TypeScript cast makes content safe.

## Exceptions

Some integrations require a narrowly audited bypass for content guaranteed by a trusted source and carefully constrained to its sink. Do not recommend stripping functionality solely because a security-sensitive API exists; inspect the actual trust boundary.
