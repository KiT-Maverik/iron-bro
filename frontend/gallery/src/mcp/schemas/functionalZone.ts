import * as z from 'zod/v4';

export enum FUNCTIONAL_ZONE {
    global = 'src',
    api = 'src/api',
    components = 'src/components',
    hooks = 'src/hooks',
    mcp = 'src/mcp',
    testing = 'src/testing',
}

const FUNCTIONAL_ZONE_KEYS = Object.keys(FUNCTIONAL_ZONE) as [
    keyof typeof FUNCTIONAL_ZONE,
    ...(keyof typeof FUNCTIONAL_ZONE)[],
];

export const FUNCTIONAL_ZONES = FUNCTIONAL_ZONE_KEYS;

export const FunctionalZone_Schema = z
    .enum(FUNCTIONAL_ZONE_KEYS)
    .describe('Functional zone identifier used for scoped MCP log and pending-test queries.');

export type FunctionalZone = z.infer<typeof FunctionalZone_Schema>;
