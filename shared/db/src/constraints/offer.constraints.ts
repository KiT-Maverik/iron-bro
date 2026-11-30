import type { RefinementConfig } from '@db-types/safe';

import { currencyConstraints } from './currency.constraints';

export const offerConstraints = {
    title: {
        type: 'string',
        minLength: 1,
        maxLength: 100,

        normalize: {
            trim: true,
        },
    },

    description: {
        type: 'string',
        minLength: 1,
        maxLength: 1000,

        normalize: {
            trim: true,
        },
    },

    currency: {
        type: 'string',
        enum: currencyConstraints.currency.enum,
    },

    artistApprovalPolicy: {
        type: 'string',
        enum: ['AUTO_APPROVE', 'MANUAL_APPROVE', 'AUTO_APPROVE_FROM_TRUSTED_PARTIES'] as const,
    },

    publisherApprovalPolicy: {
        type: 'string',
        enum: ['AUTO_APPROVE', 'MANUAL_APPROVE', 'AUTO_APPROVE_FROM_TRUSTED_PARTIES'] as const,
    },

    artistFreezeTime: {
        type: 'string',
        enum: ['WEEK', 'TWO_WEEKS', 'MONTH', 'THREE_MONTHS', 'SIX_MONTHS', 'YEAR', 'CUSTOM_DATE'] as const,
    },

    publisherFreezeTime: {
        type: 'string',
        enum: ['WEEK', 'TWO_WEEKS', 'MONTH', 'THREE_MONTHS', 'SIX_MONTHS', 'YEAR', 'CUSTOM_DATE'] as const,
    },

    artistMessage: {
        type: 'string',
        minLength: 0,
        maxLength: 5000,

        normalize: {
            trim: true,
        },
    },

    publisherMessage: {
        type: 'string',
        minLength: 0,
        maxLength: 5000,

        normalize: {
            trim: true,
        },
    },
} as const satisfies RefinementConfig;
