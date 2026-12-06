import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

const signal = {
    slug: 'frontend-react-missing-error-boundaries',
    name: 'React Missing or Insufficient Error Boundaries',
    summary:
        'React pages or independently recoverable UI regions lack effective error boundaries, allowing an unexpected rendering failure to disable unrelated functionality.',
    source: 'human',
    category: 'RLB',
    areas: ['frontend'],
    architectureStyles: [],
    languages: ['javascript', 'typescript'],
    frameworks: ['react'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An unexpected exception in a React descendant propagates to a boundary that is absent, too broadly scoped, or cannot provide useful recovery. A single faulty widget or route can consequently remove otherwise usable navigation, application shell, or independent features. The issue is insufficient failure containment, not the absence of a particular component name.',
    consequences:
        'Users may encounter a blank screen or lose access to unrelated features and unsaved work. Recovery may require a full reload, and a generic fallback may obscure which operation failed. A single rendering defect has an unnecessarily large blast radius.',
    detection:
        'Inspect actual root, router, layout, page and independently recoverable feature trees for effective boundaries, including framework-provided boundaries, class components using getDerivedStateFromError, and library wrappers. Trace which boundary catches a representative descendant render exception; check whether unaffected navigation or features survive and whether the fallback offers appropriate recovery. Where feasible, inject a controlled render failure in a test. In Next.js App Router inspect error.tsx and global-error.tsx placement, including layout errors that escape a same-segment boundary. React Router data routers may provide errorElement or ErrorBoundary. Do not infer a finding solely from a missing filename or a lack of class components.',
    recommendations:
        'Place boundaries around routes or independent failure domains according to the required recovery granularity, with a root fallback for otherwise uncaught rendering errors. Preserve unaffected UI and provide accessible, actionable fallback content, appropriate retry or navigation, and sanitized error reporting. Use the framework or existing library mechanism rather than duplicating it. Test containment and recovery with deliberate descendant failures; avoid wrapping every trivial component or retrying a deterministic failure indefinitely.',
    exceptions:
        'A small single-purpose application may reasonably have one effective boundary, and framework-managed equivalents count. Expected validation failures, ordinary request errors, event-handler exceptions, arbitrary asynchronous callbacks, and server rendering failures are not generally caught by ordinary React boundaries; handle those through their appropriate mechanisms. Suspense loading fallbacks and logging alone do not establish error containment. Report only a demonstrated or credible mismatch between boundary coverage and the intended failure domain.',
    supportingPublications: ['react-reference-component-error-boundaries', 'nextjs-docs-app-error-handling'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
