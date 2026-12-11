import type { RefinementConfig } from '../types/refinement.types.js';

/** OAuth issuer/subject are provider-defined strings, not app-defined enums. */
export const userConstraints = {
    authIssuer: { type: 'string' },
    authSubject: { type: 'string' },
} as const satisfies RefinementConfig;
