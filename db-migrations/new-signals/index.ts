import missingErrorBoundaries, {
    signalSetSlugs as missingErrorBoundariesSets,
} from './frontend/react/missing-error-boundaries.js';

import responsiveLayout, {
    signalSetSlugs as responsiveLayoutSets,
} from './frontend/responsive-layout-breaks-at-supported-viewports.js';
import repeatedUntokenizedDesignValues, {
    signalSetSlugs as repeatedUntokenizedDesignValuesSets,
} from './frontend/repeated-untokenized-design-values.js';
import textScalingBreaksUI, {
    signalSetSlugs as textScalingBreaksUISets,
} from './frontend/text-scaling-breaks-ui.js';

import unboundedTextOverflow, {
    signalSetSlugs as unboundedTextOverflowSets,
} from './frontend/unbounded-text-overflow-breaks-layout.js';

/** Native post-migration seeds. Creator attribution is editorial metadata, not a DB identity. */
export const newSignalSeeds = [
    {
        signal: missingErrorBoundaries,
        setSlugs: missingErrorBoundariesSets,
        sourcePath: 'db-migrations/new-signals/frontend/react/missing-error-boundaries.ts',
        contributor: 'mikurlov',
    },
    {
        signal: responsiveLayout,
        setSlugs: responsiveLayoutSets,
        sourcePath: 'db-migrations/new-signals/frontend/responsive-layout-breaks-at-supported-viewports.ts',
        contributor: 'mikurlov',
    },
    {
        signal: repeatedUntokenizedDesignValues,
        setSlugs: repeatedUntokenizedDesignValuesSets,
        sourcePath: 'db-migrations/new-signals/frontend/repeated-untokenized-design-values.ts',
        contributor: 'mikurlov',
    },
    {
        signal: textScalingBreaksUI,
        setSlugs: textScalingBreaksUISets,
        sourcePath: 'db-migrations/new-signals/frontend/text-scaling-breaks-ui.ts',
        contributor: 'mikurlov',
    },
    {
        signal: unboundedTextOverflow,
        setSlugs: unboundedTextOverflowSets,
        sourcePath: 'db-migrations/new-signals/frontend/unbounded-text-overflow-breaks-layout.ts',
        contributor: 'mikurlov',
    },
] as const;
