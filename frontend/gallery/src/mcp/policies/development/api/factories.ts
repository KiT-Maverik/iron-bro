import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const apiFactories: Policy = {
    name: POLICY.API_FACTORIES,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description: 'Defines API factory location, naming, and deterministic builder contract.',
    rules: [
        {
            r: `Keep API factories in src/api/factories.`,
        },
        {
            r: 'Use factories as reusable API-shaped payload builders for contract and UI tests.',
            sr: [
                { r: 'Factory API should expose make(overrides?) for full entity-compatible payloads.' },
                {
                    r: 'Factory API should expose make<CreateOperation>Request(overrides?) and make<UpdateOperation>Request(overrides?) for operation-specific payloads.',
                },
                {
                    r: 'Factory defaults must be deterministic and allow overrides only for relevant fields.',
                },
            ],
        },
    ],
    scope: {
        path: 'src/api/factories/**',
    },
};
