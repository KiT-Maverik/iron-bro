import type { RefinementConfig } from '../types/refinement.types.js';

export const subscriptionConstraints = {
    provider: { type: 'string' },
    providerSubscriptionId: { type: 'string' },
    status: { type: 'string', enum: ['active', 'past_due', 'canceled', 'expired'] as const },
} as const satisfies RefinementConfig;
