import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-010.md; provenance in adjacent notes. */
const signal = {
    slug: 'tooling-missing-environment-configuration-contract',
    name: 'Missing Environment Configuration Contract',
    summary: 'Required environment variables and safe example configurations are undocumented.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling', 'documentation'],
    description: 'Runtime environment variables are required but undocumented and no safe example contract exists.',
    problem:
        'A deployed application or developer workflow requires environment-specific values for a successful launch, build, migration, or integration, but the required keys, expected formats, secret-handling rules, and safe defaults are not discoverable from versioned documentation or validated configuration. A fresh authorized environment therefore depends on tribal knowledge, copying an actual production .env, or repeated trial and error. The defect is a missing **configuration interface contract**, not the absence of a particular .env.example filename.',
    consequences:
        'Fresh checkout, CI, staging and deployment setup can fail for missing or misnamed values, wasting diagnosis time; inexperienced contributors may copy production secrets into local files or repository history; changes to a key can silently break independently deployed consumers when no owner or validation boundary documents its meaning.',
    detection:
        'Identify environment keys actually read by runtime source, build scripts, migrations, integration clients, infrastructure templates and CI deployment jobs. Classify required versus optional inputs, default behavior, accepted type/format, security sensitivity and which deployment supplies each value. Compare them to tracked safe samples, secret-management declarations, runbooks and startup validation. Reproduce a clean authorized setup without undocumented manual values, then check whether missing/invalid required configuration fails with a useful secret-safe diagnostic. Confirm an actual undocumented requirement or unsafe workaround; no literal .env.example is necessary where deployment manifests, typed settings or managed config already provide a complete, usable contract.',
    remediation:
        'Maintain a single discoverable, environment-appropriate configuration contract: required names, purposes, allowed formats, safe placeholders, defaults, security classification, provisioning ownership and expected behavior when absent. Validate required values at the consuming trust boundary, without leaking secret contents in errors. Supply an example or versioned template only for safe values; provision real credentials via approved secret management. Test clean startup and missing/invalid values in representative environments, and update documentation when the contract changes.',
    exceptions:
        'Libraries with no externally supplied configuration need no example file. Managed platforms can document and validate their required settings through IaC/schema or provider configuration instead of a tracked .env template. Private secrets must never be copied into examples, tests or logs. Deliberately optional environment overrides with safe defaults are not missing mandatory configuration.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
