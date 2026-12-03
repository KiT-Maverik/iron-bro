import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'non-idiomatic-project-structure',
    name: 'Non-Idiomatic Project Structure',
    summary: 'Project layout disregards meaningful stack conventions without a useful reason, reducing predictability.',
    source: 'human',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Repository or application layout disregards meaningful conventions of its chosen language, framework or project type without a justified alternative. Entrypoints, source modules and major responsibilities lack a predictable organization.`,
    consequences: `- Contributors and agents cannot rely on familiar navigation conventions and must spend additional effort rediscovering the project structure.`,
    detection: `**Test navigation:** Trace a production component to its tests and back. Check whether inconsistent names, opaque folder organization or IDE discovery issues cause real navigation/maintenance friction. Feathers describes colocated and parallel test/source trees as alternatives, not a universal \`Test\` naming or folder-location rule. Diagnose the obstacle, not the syntax of a filename.

Compare repository directories, entrypoints, module organization and naming with applicable stack conventions and documented local architecture. Determine whether substantial responsibilities are organized predictably or accumulated in arbitrary locations or a single file. Investigate the resulting navigation or maintenance burden rather than treating a missing directory as sufficient evidence.

**Minimum repeatable evidence:** Start with a concrete maintenance task (find a route handler, add a component, locate its tests, or trace a dependency boundary). Demonstrate that contradictory entrypoint locations or module naming cause a real discovery, ownership or maintenance failure across multiple relevant modules, and identify the project's existing architectural convention, if any. Compare the actual workflow with a coherent alternative. A directory named differently from an industry tutorial, or the absence of \`src/components/hooks\`, is a style observation rather than a finding. If the evidence is an oversized component, prefer FE-001 or AR-005; do not file both solely due to file location.`,
    remediation: `Establish a coherent, predictable structure appropriate to the project's stack and scale. For example, a React application may separate source code, components and hooks using a layer-based or feature-based layout. Document justified deviations when necessary.

Distinction: AR-005 concerns decomposition of independent responsibilities into meaningful units; FE-001 concerns monolithic UI components. A predictable directory structure alone does not resolve either issue.`,
    exceptions: `A single-file prototype, small application, framework-prescribed layout or coherent feature-based architecture may be appropriate. No particular folder name, including src, components or hooks, is universally required.`,
    supportingPublications: ['working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['working-effectively-with-legacy-code'] as const satisfies readonly SignalSetSlug[];
export default signal;
