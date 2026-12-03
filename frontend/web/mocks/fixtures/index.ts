import { PublicSignal_Schema } from '@iron-bro/contracts/api';
import type { PublicSignal } from '@iron-bro/contracts/api';

import { architectureSamplesOne } from './architecture-one';
import { architectureAndCrossCategorySamples } from './cross-category';
import { extraSamples } from './extra';

/** Snapshot of a small, real subset of signals/*.md; never used in production. */
export const mockSignals: PublicSignal[] = [
    ...architectureSamplesOne,
    ...architectureAndCrossCategorySamples,
    ...extraSamples,
].map((signal) => PublicSignal_Schema.parse(signal));
