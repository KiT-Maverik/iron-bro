import type { RefinementConfig } from '../types/refinement.types.js';

/** Values accepted from the MCP report. 'served' is only an internal DB state. */
export const reportedCheckStatuses = ['checked', 'skipped', 'withheld'] as const;

/** Explicit non-disclosure is distinct from not performing the check. */
export const reportPlaceholderValues = ['skipped', 'withheld'] as const;

export const reviewCheckConstraints = {
    signalId: { type: 'string', minLength: 1 },
    checkStatus: { type: 'string', enum: ['served', ...reportedCheckStatuses] as const },
    finding: { type: 'string', enum: ['not-found', 'suspected', 'not-applicable'] as const },
    userVerdict: {
        type: 'string',
        enum: ['confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam'] as const,
    },
    fixStatus: { type: 'string', enum: ['deferred', 'wont-fix', 'fixed'] as const },
    userNote: { type: 'string' },
} as const satisfies RefinementConfig;
