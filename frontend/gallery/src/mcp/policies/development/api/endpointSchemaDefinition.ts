import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';

export const apiEndpointSchemaDefinition: Policy = {
    name: POLICY.API_ENDPOINT_SCHEMA_DEFINITION,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description:
        'Defines endpoint-local schema contracts, schema/type naming rules, and canonical derivation rules for request, response, query, and local storage payloads.',
    rules: [
        {
            r: `Each endpoint request folder under src/api/endpoints/** should keep endpoint-local contracts colocated in ${mentionSF(SF_MASK.SCHEMA, 'endpoint-name')} when runtime schema parsing is required by that endpoint flow.`,
        },
        {
            r: 'Define endpoint-local contracts only for the payload parts used by the endpoint flow (request, response, query, storage), and keep contract forms minimal for each part.',
            sr: [
                { r: 'Request represents request body payload contract.' },
                { r: 'Response represents response payload contract.' },
                { r: 'Query represents query params contract.' },
                { r: 'Storage represents local storage persistence contract.' },
            ],
        },
        {
            r: 'Use type-first contract design for request/query/storage payloads: derive TypeScript types from canonical entity/shared contracts first, and introduce local Zod schemas for those parts only when runtime parsing/validation actually happens in the code path.',
            sr: [
                {
                    r: 'Runtime parsing/validation includes parse, safeParse, resolver-based form validation, or any explicit runtime schema check in endpoint or consumer flow.',
                },
                {
                    r: 'If a request/query/storage payload is not runtime-validated, keep it as type-only contract and avoid redundant local Zod request schema objects.',
                },
            ],
        },
        {
            r: 'For response payloads that contain data objects/collections, define and keep a Zod response schema because response parsing is part of contract validation.',
            sr: [
                {
                    r: 'If an endpoint intentionally returns no payload (for example void/empty body), do not create a response schema object or dedicated schema file for that operation unless runtime parsing is explicitly required for another reason.',
                },
            ],
        },
        {
            r: 'Name endpoint schemas and types using operation name + mandatory suffix: RequestPayload, ResponsePayload, QueryParams, or Storage.',
            sr: [
                {
                    r: 'When request schema is present, use pattern <Operation>_RequestPayloadSchema and <Operation>_RequestPayload; when request schema is intentionally absent, keep <Operation>_RequestPayload as type-only contract.',
                },
                { r: 'Use pattern <Operation>_ResponsePayloadSchema and <Operation>_ResponsePayload.' },
                { r: 'Use pattern <Operation>_QueryParams for query params type aliases.' },
                {
                    r: 'For standard React Query option types, prefer shared UnifiedQueryOptions<ResponsePayload, ProcessedData> instead of redefining per-endpoint Omit<UseQueryOptions<...>> wrappers.',
                },
                {
                    r: 'If an endpoint needs a materially different query configuration than the shared UnifiedQueryOptions shape, allow a dedicated endpoint-local query options type that documents the reason through its specialized structure.',
                },
                { r: 'Use pattern <Operation>_Storage for local storage type aliases.' },
            ],
        },
        {
            r: 'Build endpoint-local schemas from canonical global schemas in src/api/schemas and infer endpoint-local types from endpoint-local schemas/types.',
        },
        {
            r: 'When endpoint contract matches a canonical schema without modifications, assign canonical schema/type directly to endpoint-local schema/type alias instead of duplicating validation rules.',
        },
        {
            r: `For search endpoints, define a local "searchableFields" constant in the ${mentionSF(SF_MASK.SCHEMA, 'endpoint-name')} when the endpoint supports searching by a known subset of entity fields.`,
            sr: [
                {
                    r: 'Type searchableFields from the searched entity fields rather than from ad-hoc string unions or unrelated response aliases.',
                },
                {
                    r: 'Define an operation-prefixed searchable validator in the endpoint schema file using "<Operation>_IsSearchable" naming, and expose that validator to consumers through the endpoint hook result as isSearchable.',
                },
                {
                    r: 'Do not invent searchable field names. If the searchable field set cannot be determined from the current task context, leave a TODO(api-owner): clarify searchable fields near the searchableFields constant instead of guessing values.',
                },
            ],
        },
        {
            r: 'When multiple endpoints use the same modified canonical response shape, extract that shared modified contract into src/api/schemas as a reusable generic response schema and reference it from endpoint schema files.',
            sr: [
                {
                    r: 'Use naming pattern <Entity>_GenericResponseSchema for shared modified response contracts in src/api/schemas.',
                },
            ],
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
        sf: [SF_MASK.SCHEMA],
    },
};
