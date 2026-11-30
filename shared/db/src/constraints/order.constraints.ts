import type { RefinementConfig } from '@db-types/safe';

import { currencyConstraints } from './currency.constraints';

export const orderConstraints = {
    orderStatus: {
        type: 'string',
        enum: ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'] as const,
    },
    paymentStatus: {
        type: 'string',
        enum: ['PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED', 'CANCELLED'] as const,
    },
    fulfillmentStatus: {
        type: 'string',
        enum: ['UNFULFILLED', 'PARTIALLY_FULFILLED', 'FULFILLED', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const,
    },
    currency: {
        type: 'string',
        enum: currencyConstraints.currency.enum,
    },
} as const satisfies RefinementConfig;
