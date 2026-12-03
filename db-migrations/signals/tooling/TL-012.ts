import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-012.md; provenance in adjacent notes. */
const signal = {
    slug: 'tooling-transformed-code-diagnostics-cannot-resolve-to-original-source',
    name: 'Transformed-Code Diagnostics Cannot Resolve to Original Source',
    summary:
        'A deployed or tested JavaScript build has missing, stale or broken source-map links, preventing consequential runtime failures from being diagnosed in maintained source.',
    source: 'ai',
    category: 'RLB',
    areas: ['tooling', 'frontend'],
    languages: ['typescript', 'javascript'],
    problem:
        'An application executes transpiled, bundled or minified JavaScript, but its build or observability path does not preserve a usable mapping to the authored source. Source maps may be absent, refer to stale compilation artifacts, lose their references during bundling, be unavailable to the configured error-reporting system, or map only to an intermediate generated file. Consequential stack traces then point to minified offsets or code not maintained directly by the team.\n\nThis is a **broken diagnostic artifact chain** on a supported debugging or incident-response workflow, not a rule that every public deployment must publish readable source maps. An associated disclosure concern is that source maps may embed original source content; access policy is part of the remediation.',
    consequences:
        '- A production or reproducible test exception cannot reliably be located in the maintained TypeScript file and line.\n- Engineers debug stale/intermediate JavaScript, delaying incident resolution or misidentifying the failing statement.\n- Exposing source-map files with embedded `sourcesContent` can unintentionally disclose authored source to clients when the build intends those artifacts to remain private.',
    detection:
        '1. Identify a supported transformed-code execution path and how errors are inspected: browser devtools, Node stack traces, source-map-support integration or a crash-reporting/symbolication service.\n2. Trace emitted `.js`, any `.map`, `sourceMappingURL` references, subsequent bundling/minification and artifact upload/deployment. Check the final artifact hashes and whether maps correspond to the **exact running build**.\n3. Use a reproducible exception or mapped stack frame to demonstrate that the reported location cannot resolve to the correct authored source. A missing public `.map` URL alone is not a defect if an authorized private symbolication path is functional.\n4. Check whether maps include source contents, whether publishing them is intentional, and whether access controls or separate private artifact storage preserve debugging while honoring confidentiality requirements. Do not claim every source map leaks secrets.',
    remediation:
        "Generate and retain correct source maps for the transformed stages that matter to the project's debugging contract, and preserve the mapping through all bundling steps to the actual runtime artifact. Upload private maps to the authorized error-reporting system or configure debugger access appropriately; verify a representative mapped stack from the final build. When avoiding source disclosure, prefer private/hidden maps or disable embedded source content where suitable, without destroying required diagnostic traceability. Match the map to the precise deployment revision.",
    exceptions:
        'Some hardened systems intentionally restrict all source-level debug information and rely on another adequate incident diagnostic process. Directly executed untransformed JavaScript may not need maps. A project that successfully symbolicates privately should not be flagged merely for withholding maps from public HTTP clients.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
