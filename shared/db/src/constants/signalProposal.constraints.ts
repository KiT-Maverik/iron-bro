import type { RefinementConfig } from '../types/refinement.types.js';
import { signalConstraints } from './signal.constraints.js';

/** Reuses the same catalog taxonomy, source and technology facets. */
export const signalProposalConstraints = {
    status: { type: 'string', enum: ['pending', 'approved', 'rejected'] as const },
    name: signalConstraints.name,
    summary: signalConstraints.summary,
    source: signalConstraints.source,
    category: signalConstraints.category,
    areas: signalConstraints.areas,
    architectureStyles: signalConstraints.architectureStyles,
    languages: signalConstraints.languages,
    frameworks: signalConstraints.frameworks,
    runtimes: signalConstraints.runtimes,
    ecosystems: signalConstraints.ecosystems,
    tools: signalConstraints.tools,
    agentEnvironments: signalConstraints.agentEnvironments,
    description: signalConstraints.description,
    problem: signalConstraints.problem,
    consequences: signalConstraints.consequences,
    detection: signalConstraints.detection,
    recommendations: signalConstraints.recommendations,
    exceptions: signalConstraints.exceptions,
    supportingPublications: signalConstraints.supportingPublications,
    reporter: signalConstraints.reporter,
} as const satisfies RefinementConfig;
