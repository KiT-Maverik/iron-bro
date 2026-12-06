import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/**
 * Proposed Legends test set. This is an editorial manifest, NOT a published DB seed.
 * Its membership contains candidate slugs only; DB identities are never guessed.
 * Final members may include existing signals after the separately authorized dedup pass.
 */
export const mattPocockTestSet = {
    slug: 'matt-pocock-skills',
    name: 'Matt Pocock — Skills for Real Engineers',
    description: 'Candidate review signals derived from Matt Pocock’s public engineering and agent skills. Independent editorial analysis, not an endorsement.',
    type: 'legend' satisfies SignalSetType,
    uiGroup: 'legends',
    editorialStatus: 'candidate' as const,
    sourceRepository: 'mattpocock/skills',
    sourceCommit: 'f72828b1963140a33111a18bb3c4c64ebac305bc',
    candidateSlugs,
} as const;
