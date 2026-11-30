import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const apiQueryBehavior: Policy = {
    name: POLICY.API_QUERY_BEHAVIOR,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description:
        'Defines TanStack query-hook contracts for endpoint queries, search flows, and persisted search-model behavior.',
    rules: [
        {
            r: 'Implement endpoint query hooks as TanStack Query wrappers that expose both the named query object and stable domain-facing derived data aliases.',
            sr: [
                {
                    r: 'Return the query object under a named operation key such as getTrackById, searchTracksByLimit, or getRoles.',
                },
                {
                    r: 'Expose domain-facing aliases such as track, tracksList, usersList, or recognitionJobsList instead of forcing UI consumers to read query.data directly.',
                },
            ],
        },
        {
            r: 'Read request lifecycle state from TanStack query objects instead of defining legacy ad-hoc hook state triples such as data/loading/error.',
            sr: [
                {
                    r: 'Expose loading or fetch progress from TanStack query properties such as isLoading, isPending, or isFetching as appropriate for the hook shape.',
                },
                {
                    r: 'Do not introduce parallel local hook state for response data or request status when TanStack query state already provides it.',
                },
            ],
        },
        {
            r: 'For search-by-limit hooks, preserve the shared controller contract around searchModel, setSearchModel, and request gating.',
            sr: [
                {
                    r: 'Expose searchModel and setSearchModel from the shared limit-search controller whenever the endpoint participates in limit-search UI flows.',
                },
                {
                    r: 'Expose isSearchable when the endpoint supports a constrained searchable field subset.',
                },
                {
                    r: 'Gate the TanStack query with enabled semantics so search requests do not auto-fetch on mount when the derived request payload is empty.',
                },
                {
                    r: 'When a valid persisted search model restores non-empty request filters, allow the TanStack query to auto-fetch on mount.',
                },
            ],
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
    },
};
