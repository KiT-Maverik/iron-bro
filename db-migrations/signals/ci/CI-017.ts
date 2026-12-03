import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/ci/CI-017.md; independently assigned editorial identity. */
const signal = {
    slug: "duplicated-ci-execution",
    name: "Duplicated CI Execution",
    summary: "Independent workflows redundantly validate the same revision without a clear reason.",
    source: "ai",
    category: SignalCategoryCode.EFC,
    areas: ["ci-cd"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Separate workflows unknowingly execute equivalent checks on the same revision.",
    consequences: "- Repeated validation consumes time without distinct assurance.",
    detection: "Compare workflows for repeated equivalent checks on the same revision.\n\nEnumerate workflows and triggers for the same commit SHA and equivalent job parameters, including push plus pull_request events, reusable workflow calls and branch filters. Check outputs and security contexts before labeling them redundant; distinct trust scopes or coverage configurations justify separate runs.",
    remediation: "Deduplicate equivalent workflow runs and preserve distinct quality gates.\n\nDeduplicate equivalent triggers, centralize reusable validation steps, or give repeated executions distinct requirements. Verify required-status check names, fork permissions and protected-branch behavior after adjustment.",
    exceptions: "Intentional independent validation can be required for platform matrices or trust separation.\n\nSeparate untrusted-PR and trusted-post-merge checks, publish workflows and environment matrices may legitimately revalidate identical commits.",
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
