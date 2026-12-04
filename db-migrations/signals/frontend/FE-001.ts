import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-001.md; original contributor attribution is preserved there. */
const signal = {
    slug: 'frontend-monolithic-components',
    name: 'Insufficient Frontend Decomposition',
    summary:
        'A frontend component or module entangles independently evolving presentation, state, data, styling, and utility responsibilities, making changes and tests needlessly coupled.',
    source: 'human',
    category: 'ARC',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A frontend component or file becomes the owner of several responsibilities that should evolve independently: UI markup and layout, visual styling, state and interaction workflows, data loading, domain decisions, reusable helpers, and sometimes unrelated sibling components. The concern is not that JSX, styles, handlers, or small local utilities coexist; those may form one cohesive feature. It arises when unrelated concerns share one module or component lifecycle, internal state, imports, or edit surface without a meaningful ownership boundary. An agent may keep appending every new function, widget, and style to the initial component rather than establishing cohesive modules.',
    consequences:
        'A change to one feature requires editing a shared file and risks disturbing unrelated behavior or presentation. Reusable utilities remain coupled to rendering or browser dependencies; tests for one concern must configure another concern\'s state, services, or styling assumptions. Separate developers or agents frequently conflict on the same file, and review of focused changes becomes harder. Evaluate these effects against real change paths rather than treating a long file as a defect by itself.',
    detection:
        'Inspect a representative frontend component or module and map the responsibilities of its exports, internal components, style definitions, hooks, event handlers, data operations, and utilities. Look for unrelated features or independent consumers changing for different reasons, state/effect graphs that mix workflows, helpers that need UI mounting to test, or changes that repeatedly modify an otherwise unrelated region. Trace one actual change, reuse scenario, or test setup to demonstrate coupling and identify the smallest responsible boundary. Examine nearby modules and framework conventions before concluding the design lacks decomposition. Do not report from line count, a single-file component convention, co-located CSS-in-JS, inline styles, or private helper functions alone. If the specific issue is a reusable business policy placed in UI code, consider the more focused Business Logic Embedded in UI signal instead of reporting both for the same root cause.',
    remediation:
        'Decompose along cohesive responsibilities and stable change boundaries. Extract independently meaningful view regions into components, reusable stateful behavior into hooks/composables or equivalent abstractions, pure helpers into focused utilities, and data or domain operations into appropriately owned services when needed. Separate styling only when it has an independent concern or improves maintenance; co-located component styles are valid when cohesive. Keep related markup, local styles, and simple handlers together where that is clearer. Preserve data flow, state lifetime, context, event behavior, accessibility, and the existing public interface; add focused unit/component tests plus relevant integration coverage. Avoid mechanical splitting into many tiny files or layers that increase navigation and indirection without reducing coupling.',
    exceptions:
        'A large but cohesive component, a self-contained feature module, single-file component formats, or intentional co-location of markup, styles, handlers, and private helpers may be the clearest design. Do not require a particular folder structure or one file per concern. Report only when insufficient separation has a credible, concrete cost in understanding, independent change, testing, reuse, or reliability.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
