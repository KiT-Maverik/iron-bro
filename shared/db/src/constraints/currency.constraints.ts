import type { RefinementConfig } from '@db-types/safe';

export const currencyConstraints = {
    currency: {
        type: 'string',
        enum: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'UAH'] as const,
    },
} as const satisfies RefinementConfig;
