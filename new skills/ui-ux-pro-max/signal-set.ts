import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';
import { candidateSlugs } from './candidates/index.js';

/** Suggested community Signal Set; editorial only, NOT a DB seed or importer registration. */
export const uiUxProMaxCandidateSet = {
  slug: 'ui-ux-pro-max-interface-quality',
  name: 'UI/UX Pro Max — Interface Quality',
  description: 'Draft code-review signals inspired by a community UI/UX design-intelligence skill, subject to independent editorial review and deduplication. Not a normative standard or creator endorsement.',
  type: 'community' satisfies SignalSetType,
  editorialStatus: 'integration-reviewed-proposal' as const,
  sourceRepository: 'nextlevelbuilder/ui-ux-pro-max-skill',
  sourceCommit: '10c940056cce709c05df020b40e7113d62b3a30e',
  candidateSlugs,
  canonicalSlugs: [...new Set([...candidateSlugs, 'clickable-nonsemantic-element-without-keyboard-operation', 'keyboard-focus-obscured-by-sticky-ui', 'interactive-controls-without-accessible-names', 'dynamic-ui-status-not-announced', 'interface-animation-ignores-reduced-motion', 'unsaved-form-state-lost-on-navigation'])],
} as const;
