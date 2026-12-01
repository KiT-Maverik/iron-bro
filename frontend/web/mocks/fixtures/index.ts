import { GetSignal_Output_Schema } from '@art/contracts/api';
import type { GetSignal_Output } from '@art/contracts/api';

import { architectureSamplesOne } from './architecture-one';
import { architectureAndCrossCategorySamples } from './cross-category';
import { extraSamples } from './extra';

/** Snapshot of a small, real subset of signals/*.md; never used in production. */
export const mockSignals: GetSignal_Output[] = [
  ...architectureSamplesOne,
  ...architectureAndCrossCategorySamples,
  ...extraSamples,
].map((signal) => GetSignal_Output_Schema.parse(signal));
