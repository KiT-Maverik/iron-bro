/* Development-only fixtures transcribed from the existing signals Markdown catalog. */
import type { PublicSignal } from '@iron-bro/contracts/api';

export const extraSamples = [
    {
        id: 'FE-001',
        name: 'Monolithic Components',
        summary: 'Oversized UI components combine unrelated responsibilities and prevent focused reuse and testing.',
        source: 'human',
        category: 'architecture',
        areas: ['frontend'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'A UI component owns rendering, data orchestration, and unrelated behaviors instead of bounded responsibilities. A related manifestation is accumulating multiple independently meaningful UI components in one file without a coherent reason.',
        consequences: '- A change to one behavior can disturb unrelated UI paths and requires broad test setup.',
        detection:
            'Identify UI components that mix independent domain state, rendering, fetch orchestration and navigation, or files that accumulate independent UI components without meaningful boundaries. The original example involved React, but size or use of React alone is not evidence of an architectural problem.',
        remediation:
            'Split independent fetching, business rules and rendering into cohesive units with explicit interfaces. Extract reusable UI subcomponents where they represent coherent responsibilities or recurring UI behavior; organize independent components into cohesive modules or files where this improves reuse and testability. Do not split by line count alone.',
        exceptions:
            'A larger component or file is justified when its behavior and local subcomponents are cohesive and splitting would add needless indirection.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'GH-001',
        name: 'Ephemeral Artifact Accumulation',
        summary:
            'Temporary audit reports and migration notes clutter repository history instead of appropriate task records or artifacts.',
        source: 'human',
        category: 'engineering-efficiency',
        areas: ['repository'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'Agents commit transient reports, review notes, logs and task summaries alongside long-lived source without a durable repository-level need.',
        consequences: '- The repository becomes noisy and agents may mistake obsolete artifacts for current guidance.',
        detection: 'Find temporary reports committed as canonical references despite becoming obsolete.',
        remediation:
            'Keep transient records in appropriate issues, pull requests, review comments or artifacts; retain repository documents when they serve durable specification, evidence, compliance or operational purposes.',
        exceptions: 'Committed reports are justified when they are durable source evidence or specifications.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'TY-001',
        name: 'Unjustified Type Assertions',
        summary: 'Type assertions conceal contract problems instead of expressing accurate types.',
        source: 'human',
        category: 'correctness',
        areas: ['types'],
        architectureStyles: [],
        languages: ['typescript'],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description:
            'Type assertions force compiler acceptance without proving that the value meets the asserted contract.',
        problem:
            'Assertions and casts override inferred typing when proper contracts could express the real constraint.',
        consequences: '- Invalid assumptions survive compilation and surface as runtime defects.',
        detection:
            'Inspect unsafe type assertions and double casts; trace the underlying value to a proven invariant before treating the cast as acceptable.',
        remediation: 'Repair type definitions and checked boundaries instead of asserting away mismatches.',
        exceptions: 'Constrained interoperable boundaries and `as const` can be appropriate.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'TL-001',
        name: 'Unnecessary AST Parsing',
        summary:
            'Custom AST processing is introduced for tasks that standard tooling or simpler text-level operations already handle.',
        source: 'human',
        category: 'engineering-efficiency',
        areas: ['tooling'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'An agent introduces an AST parser to edit or inspect files although existing tooling already performs the operation.',
        consequences:
            '- The parser creates new failure modes for syntax variants and increases maintenance and dependencies.',
        detection: 'Identify custom AST processing and compare the exact job with established repository tooling.',
        remediation:
            'Use the existing compiler, formatter, validator or simple data/text operation when it suffices. Reserve AST-based tools for tasks requiring syntax-aware analysis or edits.',
        exceptions:
            'AST parsing is appropriate for syntax-aware edits or analysis that genuinely require an AST. The concern is unnecessary custom parsing, not legitimate use of the TypeScript compiler API or established codemods.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'CI-002',
        name: 'Flat CI Quality Gates',
        summary: 'Every development stage runs identical expensive checks without proportional assurance.',
        source: 'human',
        category: 'engineering-efficiency',
        areas: ['ci-cd'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'Validation scope is not differentiated by change maturity, target branch, integration boundary or delivery risk. This can impose unnecessary checks during drafting or insufficient checks at production boundaries.',
        consequences:
            '- Intermediate iterations may consume production-grade CI resources without proportional value, while overly weak uniform gates may fail to protect higher-risk integration.',
        detection:
            'Compare validation requirements across draft PRs, review-ready changes, development integration and production integration where applicable. Assess whether each gate provides assurance proportional to the stage and risk. Distinguish gate policy from the frequency of intermediate commit-triggered execution (CI-003).',
        remediation:
            "Define progressive gates: cheap feedback during drafting, broader checks at review or development integration, and complete required checks at the production or release boundary. Choose concrete checks based on the project's risks and contracts; keep full validation available on demand when needed.",
        exceptions: 'High-risk changes may need stringent checks on every relevant commit.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'SE-016',
        name: 'Insecure Default Configuration',
        summary: 'Production-unsafe defaults require manual hardening instead of defaulting to safe behavior.',
        source: 'ai',
        category: 'security',
        areas: ['cross-cutting'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem: 'Production defaults permit unsafe access or diagnostics unless manually overridden.',
        consequences: '- A missed configuration step leaves the deployed service unnecessarily exposed.',
        detection: 'Review production defaults for permissive access, diagnostics and privileges.',
        remediation:
            'Choose restrictive production defaults and require explicit opt-in to unsafe development behavior.',
        exceptions: 'Temporary explicit overrides may be needed in isolated authorized environments.',
        supportingPublications: null,
        reporter: null,
    },
    {
        id: 'TE-002',
        name: 'Unnecessary Test Scope',
        summary:
            'An individual test combines more behaviors, dependencies or integration setup than its regression objective requires.',
        source: 'human',
        category: 'test-quality',
        areas: ['tests', 'frontend'],
        architectureStyles: [],
        languages: [],
        frameworks: [],
        runtimes: [],
        ecosystems: [],
        tools: [],
        agentEnvironments: [],
        description: null,
        problem:
            'An individual test combines independent behaviors or requires broad setup, dependencies and interactions that are not necessary to establish its intended guarantee.',
        consequences:
            '- Excessive setup and unrelated behavior increase execution and maintenance costs, obscure failure causes, and make focused debugging harder.',
        detection:
            'Identify the regression guarantee of each test. Inspect whether unrelated assertions, operations, providers or dependencies could be removed or tested independently without losing that guarantee. Distinguish unnecessary scope within an individual test from monolithic test-file organization (TE-003).',
        remediation:
            'Test cohesive behaviors at the smallest sufficient scope. Separate independent scenarios and remove irrelevant setup while retaining integration coverage for real cross-component or cross-system contracts.',
        exceptions:
            'Integration and end-to-end tests legitimately exercise multiple interacting units when their combined behavior is the intended guarantee. Multiple assertions may establish one cohesive contract; atomicity does not mean one assertion per test.',
        supportingPublications: null,
        reporter: null,
    },
] satisfies PublicSignal[];
