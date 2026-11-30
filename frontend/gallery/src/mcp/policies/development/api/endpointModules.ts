import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const apiEndpointModules: Policy = {
    name: POLICY.API_ENDPOINT_MODULES,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description: 'Defines endpoint request module composition, colocated MSW conventions, and export grouping rules.',
    rules: [
        {
            r: 'Organize endpoint modules by entity and request subfolder under src/api/endpoints.',
            sr: [
                {
                    r: `Each request folder must include ${mentionSF(SF_MASK.API, 'requestName')} and ${mentionSF(SF_MASK.HOOK, 'requestName')}.`,
                },
                {
                    r: `Each request folder must include a local index.ts that exports only ${mentionSF(SF_MASK.HOOK, 'endpoint-name')} and ${mentionSF(SF_MASK.SCHEMA, 'endpoint-name')}.`,
                    sr: [
                        {
                            r: `Do not export ${mentionSF(SF_MASK.API, 'endpoint-name')} from local request index.ts files.`,
                        },
                    ],
                },
                {
                    r: `Optional mock handlers must be colocated as ${mentionSF(SF_MASK.MSW, 'requestName')} in the same request folder.`,
                },
            ],
        },
        {
            r: 'MSW handlers must use API route constants as single source of truth and prefer factory-driven typed responses.',
        },
        {
            r: 'Export MSW handlers as <requestName>_MSW and keep endpoint naming consistent (<requestName>_API, use<requestName>).',
        },
        {
            r: 'Register MSW handlers only in runtimes that use them; global setup registration is not mandatory per handler.',
        },
        {
            r: 'Export local endpoint index.ts modules through src/api/endpoints/index.ts grouped by entity with one empty line between groups.',
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
    },
};
