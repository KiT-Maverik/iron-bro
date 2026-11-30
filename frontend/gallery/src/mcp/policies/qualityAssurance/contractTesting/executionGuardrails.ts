import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const contractTestingExecutionGuardrails: Policy = {
    name: POLICY.CONTRACT_TESTING_EXECUTION_GUARDRAILS,
    domain: POLICY_DOMAIN.CONTRACT_TESTING,
    description: 'Defines mandatory command and runtime options for executing API contract test specs.',
    rules: [
        { r: 'Run API contract tests via package script: npm run test:contracts.' },
        {
            r: 'If running a targeted API contract spec manually, mirror package script options exactly: NODE_NO_WARNINGS=1, NODE_OPTIONS=--use-system-ca, --mode development, and --config src/testing/configs/vitest.contracts.config.ts.',
        },
        {
            r: 'Do not run API contract specs with bare npx vitest run defaults, because missing mode and options can produce false failures such as Invalid URL or TLS certificate errors.',
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
        sf: [SF_MASK.CONTRACTS_SPEC, SF_MASK.CONFIG_TS, SF_MASK.SETUP],
    },
};
