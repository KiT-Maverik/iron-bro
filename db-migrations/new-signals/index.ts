import missingErrorBoundaries, {
    signalSetSlugs as missingErrorBoundariesSets,
} from './frontend/react/missing-error-boundaries.js';

/** Native post-migration seeds. Creator attribution is editorial metadata, not a DB identity. */
export const newSignalSeeds = [
    {
        signal: missingErrorBoundaries,
        setSlugs: missingErrorBoundariesSets,
        sourcePath: 'db-migrations/new-signals/frontend/react/missing-error-boundaries.ts',
        contributor: 'mikurlov',
    },
] as const;
