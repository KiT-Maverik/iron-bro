import { deriveSignalSetCoverage } from './setMetadata.js';

export type SetDirectoryMember = {
    category: string;
    areas: readonly string[];
    architectureStyles: readonly string[];
    languages: readonly string[];
    frameworks: readonly string[];
    runtimes: readonly string[];
    ecosystems: readonly string[];
    tools: readonly string[];
    agentEnvironments: readonly string[];
};

type TechnologyFacet = Exclude<keyof SetDirectoryMember, 'category' | 'areas'>;

/** Recalculate public directory coverage from current member signals, never stale set-level snapshots. */
export function deriveSignalSetDirectoryMetadata(members: readonly SetDirectoryMember[]) {
    const coverage = deriveSignalSetCoverage(members);
    function distinct(key: TechnologyFacet) {
        return [...new Set(members.flatMap((member) => member[key]))].sort();
    }
    return {
        signalCount: members.length,
        categories: coverage.categories.map((item) => item.category),
        areas: coverage.areas,
        architectureStyles: distinct('architectureStyles'),
        languages: distinct('languages'),
        frameworks: distinct('frameworks'),
        runtimes: distinct('runtimes'),
        ecosystems: distinct('ecosystems'),
        tools: distinct('tools'),
        agentEnvironments: distinct('agentEnvironments'),
    };
}
