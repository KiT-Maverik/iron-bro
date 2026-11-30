import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const apiMutationBehavior: Policy = {
    name: POLICY.API_MUTATION_BEHAVIOR,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description:
        'Defines TanStack mutation-hook contracts, mutation result typing, and named mutation exposure rules for endpoint mutations.',
    rules: [
        {
            r: 'Implement endpoint mutation hooks as TanStack mutation wrappers that expose a named mutation result object instead of a raw async function.',
            sr: [
                {
                    r: 'Return mutation results under named keys such as createTrack, updateSender, or retryRecognitionJob.',
                },
                {
                    r: 'UI consumers should call mutateAsync on the named mutation result object instead of treating the hook result as a callable function.',
                },
            ],
        },
        {
            r: 'Name the type that represents the returned TanStack mutation object as <Operation>_MutationResult.',
            sr: [
                { r: 'Use <Operation>_MutationOptions for the mutation options type.' },
                {
                    r: 'Do not use the ambiguous <Operation>_Mutation name for the returned mutation result object; prefer <Operation>_MutationResult.',
                },
            ],
        },
        {
            r: 'Read mutation lifecycle state from the TanStack mutation result object instead of introducing parallel local mutation status state.',
            sr: [
                {
                    r: 'Use TanStack mutation state such as isPending from the named mutation result object.',
                },
                {
                    r: 'Keep mutation request payload shaping inside endpoint hooks so UI consumers pass domain-level arguments rather than transport-specific wiring when a stable endpoint contract exists.',
                },
            ],
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
    },
};
