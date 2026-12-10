import type { RefinementConfig } from '../types/refinement.types.js';

/** One source of truth for Review Profile text fields across PostgreSQL, API, MCP and web. */
export const reviewProfileConstraints = {
    name: { type: 'string', minLength: 1, maxLength: 120, normalize: { trim: true } },
    description: { type: 'string', minLength: 1, maxLength: 500, normalize: { trim: true } },
} as const satisfies RefinementConfig;
