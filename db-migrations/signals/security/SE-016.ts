import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-016.md; no stored identity authored. */
const signal = {
    slug: 'security-insecure-default-configuration',
    name: 'Insecure Default Configuration',
    summary: 'Production-unsafe defaults require manual hardening instead of defaulting to safe behavior.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A fresh production installation, an omitted environment variable or an incomplete deployment configuration enables privileges, diagnostics or other access that should require explicit authorization. The risk is a fail-open production default, not a consciously selected and protected development mode.',
    consequences:
        '- A routine new deployment, forgotten flag or configuration drift can expose a privileged endpoint, overly broad access or sensitive diagnostics before any explicit approval.\n- Operators may assume security controls are enabled because normal hardened environments work, leaving unconfigured recovery, preview or regional deployments vulnerable.',
    detection:
        '**Effective configuration verification (Secure by Design, Chapter 8):** Check the deployed configuration after overlays, environment injection and framework defaults, not just the checked-in template. Use a production-like test to exercise omitted/malformed settings and relevant security defaults; configuration values considered safe in local development may be dangerous for the actual deployment. Only report a realistically reachable unsafe configuration, and avoid assuming the absence of an explicit setting implies the library default is unsafe.\n\n- Identify the secure intended production baseline and inspect code defaults, environment loaders, helm/terraform manifests, secret absence behavior and gateway fallbacks. Test a fresh/minimal deployment configuration in an isolated environment and observe effective access, diagnostics and security-relevant HTTP behavior.\n- Check unknown or malformed values as well as missing values: a parsing failure should not silently become `allowAll`, no-auth, open CORS for credentialed traffic, or unrestricted privileged operations.\n- Confirm a realistic production deployment path can activate the unsafe behavior. Distinguish SE-010 (development-only settings accidentally enabled in production), which has a different origin; avoid reporting both for one misconfiguration.',
    remediation:
        '- Make the default or missing-configuration behavior deny/restrict access, disable debug surfaces and require explicit, validated enablement for privileged capabilities; fail startup when a required security credential or policy is absent.\n- Keep exceptional development overrides scoped to isolated environments with independently verified boundaries. Ensure framework/proxy defaults cannot bypass the intended application policy.\n- Add automated tests of fresh-production and malformed-config startup paths, verify denied privileged requests end-to-end, and document the minimum secure deployment contract.',
    exceptions:
        '- Deliberately public resources need not require authentication merely to satisfy a default-deny preference; evaluate the policy they actually promise.\n- Approved temporary or administrative overrides can be appropriate under explicit authentication, network scoping and audit controls, rather than through an implicit unsafe fallback.',
    supportingPublications: ['secure-by-design', 'source-owasp-api-security-top-10-2023'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'source-owasp-api-security-top-10-2023',
] as const satisfies readonly SignalSetSlug[];
export default signal;
