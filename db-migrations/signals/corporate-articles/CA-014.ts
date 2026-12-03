import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-014.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-missing-required-react-context-provider',
    name: 'Missing Required React Context Provider',
    summary:
        'A React component or hook reads a required context without the provider demanded by its library or application contract.',
    source: 'ai',
    category: 'CRS',
    areas: ['frontend', 'tests'],
    languages: ['javascript', 'typescript'],
    frameworks: ['react'],
    problem:
        'Generated React code invokes a context-dependent hook such as useQuery/useMutation while the mounted subtree lacks the corresponding QueryClientProvider, causing a runtime error or unintended fallback.',
    consequences:
        '- Routes or preview components crash only when executed, despite successful static checks.\n- Inconsistent provider placement produces hard-to-reproduce behavior and invalid test assumptions.',
    detection:
        '- Identify context-dependent hooks or components and their documented provider requirements, including which provider instance is required.\n- Trace actual mount roots: app layout, nested routes, modal/portal trees, server/client boundaries, Storybook and tests. A provider imported elsewhere does not guarantee that it is an ancestor of this consumer.\n- Mount a representative failing path or run the relevant integration test to verify the missing-provider error. Exempt optional contexts with a supported default/fallback and consumer paths that never mount without their provider.',
    remediation:
        '- Place the provider at the smallest correct shared boundary and initialize required context values.\n- Provide equivalent wrappers in component tests and isolated previews that intentionally mount consumers.',
    exceptions:
        '- A deliberate optional-context hook with a supported fallback is not a defect.\n- Components may receive their dependencies explicitly and not require a provider; verify the actual hook contract.',
    supportingPublications: ['article-vercel-blog-how-we-made-v0-an-effective-coding-agent'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-vercel'] as const satisfies readonly SignalSetSlug[];
export default signal;
