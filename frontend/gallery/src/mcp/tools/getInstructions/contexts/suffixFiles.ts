import { SF_MASK } from '@mcp/constants';
import { ContextType, type SuffixFilesContext } from '@mcp/schemas/instruction';

export const SUFFIX_FILES_CONTEXT = {
    type: ContextType.SUFFIX_FILES,
    description:
        'Reference block for all suffix-file masks and their meanings used in suffix policies and project documentation.',
    content: {
        ai: {
            mask: SF_MASK.AI,
            description: 'Generated AI summary documents.',
        },
        api: {
            mask: SF_MASK.API,
            description: 'Endpoint-facing API operations (request/response integration logic).',
        },
        client: {
            mask: SF_MASK.CLIENT,
            description: 'Low-level API client configuration and transport setup.',
        },
        configJs: {
            mask: SF_MASK.CONFIG_JS,
            description: 'JavaScript configuration modules.',
        },
        configTs: {
            mask: SF_MASK.CONFIG_TS,
            description: 'TypeScript configuration modules for tools/runners.',
        },
        constants: {
            mask: SF_MASK.CONSTANTS,
            description: 'Stable constants for pages, widgets, API, and tests.',
        },
        contractsSpec: {
            mask: SF_MASK.CONTRACTS_SPEC,
            description: 'API contract test specs.',
        },
        e2eFixture: {
            mask: SF_MASK.E2E_FIXTURE,
            description: 'E2E fixture setup and helpers.',
        },
        e2eMock: {
            mask: SF_MASK.E2E_MOCK,
            description: 'E2E mock helpers.',
        },
        e2ePom: {
            mask: SF_MASK.E2E_POM,
            description: 'Playwright page object models.',
        },
        e2eSpec: {
            mask: SF_MASK.E2E_SPEC,
            description: 'Playwright end-to-end flow specs.',
        },
        factory: {
            mask: SF_MASK.FACTORY,
            description: 'Entity-focused data factories for deterministic test and seed object construction.',
        },
        feComponent: {
            mask: SF_MASK.FE_COMPONENT,
            description: 'Frontend React component entry files.',
        },
        hook: {
            mask: SF_MASK.HOOK,
            description: 'Reusable hooks that wrap API calls or shared UI behavior.',
        },
        locale: {
            mask: SF_MASK.LOCALE,
            description: 'Localizable labels/text constants for UI scopes.',
        },
        mcpGenerator: {
            mask: SF_MASK.MCP_GENERATOR,
            description: 'Function that generates documentation for testing.',
        },
        mcpTool: {
            mask: SF_MASK.MCP_TOOL,
            description: 'Tool that is used via the MCP server.',
        },
        msw: {
            mask: SF_MASK.MSW,
            description: 'Endpoint-scoped MSW handlers for mocked API behavior.',
        },
        schema: {
            mask: SF_MASK.SCHEMA,
            description: 'Zod schemas for entities, payloads, and contracts.',
        },
        setup: {
            mask: SF_MASK.SETUP,
            description: 'Shared test bootstrap/setup modules.',
        },
        styles: {
            mask: SF_MASK.STYLES,
            description: 'Component-scoped style helpers/tokens.',
        },
        types: {
            mask: SF_MASK.TYPES,
            description: 'Shared or scope-local TypeScript type declarations.',
        },
        unitFixture: {
            mask: SF_MASK.UNIT_FIXTURE,
            description: 'Unit-test fixture builders.',
        },
        unitMock: {
            mask: SF_MASK.UNIT_MOCK,
            description: 'Unit-test mock helpers.',
        },
        unitSpec: {
            mask: SF_MASK.UNIT_SPEC,
            description: 'Executable unit test specs.',
        },
        utils: {
            mask: SF_MASK.UTILS,
            description: 'Focused utility helpers without UI rendering responsibility.',
        },
    },
} satisfies SuffixFilesContext;
