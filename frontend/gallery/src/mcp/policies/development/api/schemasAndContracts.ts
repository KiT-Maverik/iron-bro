import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const apiSchemasAndContracts: Policy = {
    name: POLICY.API_SCHEMAS_AND_CONTRACTS,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description:
        'Defines API schema source-of-truth rules, derivation strategy, naming policy, and shared contract placement.',
    rules: [
        {
            r: 'Use Zod schemas in src/api/schemas as API contract source of truth and infer TypeScript types from them.',
        },
        {
            r: `Name entity schema files as ${mentionSF(SF_MASK.SCHEMA, 'entity')} and keep canonical field validation in explicit *_EntitySchema declarations.`,
        },
        {
            r: 'Derive operation schemas via pick, omit, partial, required, extend, and merge instead of duplicating field validation.',
        },
        {
            r: 'For complex entities, define nested sub-entity schemas first and then compose root schemas.',
        },
        {
            r: `Keep canonical reusable entity/shared contracts in src/api/schemas and keep endpoint-specific operation contracts in endpoint-local ${mentionSF(SF_MASK.SCHEMA, 'endpoint-name')} files.`,
        },
        {
            r: 'When a contract is shared by multiple endpoints, place it in common.schema.ts and reference it explicitly.',
        },
        {
            r: 'Avoid opaque operation-to-operation alias inheritance when it reduces readability; prefer direct shared contract references.',
        },
        { r: 'Ensure all schema files participate in src/api/schemas/index.ts exports.' },
    ],
    scope: {
        path: 'src/api/schemas/**',
    },
};
