import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it, vi } from '@jest/globals';

import { PERSISTENT_FILE, POLICY, TOOL } from '@mcp/constants';
import { POLICY_DOMAIN_DESCRIPTION } from '@mcp/constants/common';
import { SF_MASK } from '@mcp/constants/suffixFiles';
import * as policiesModule from '@mcp/policies';
import { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
import { ContextType, INSTRUCTION_DESCRIPTION } from '@mcp/schemas/instruction';
import { createPolicySet, POLICY_SET_DOMAIN_ORDER } from '@mcp/utils';
import { artSchema as Art_Schema } from '@iron-bro/db/schemas';

import { INSTRUCTION_REFERENCE } from './constants';
import { BUSINESS_SCHEMA_CONTEXT } from './contexts/businessShema';
import { GLOSSARY_CONTEXT } from './contexts/glossary';
import { MCP_ARCHITECTURE_CONTEXT } from './contexts/mcpArchitecture';
import { PLAYBOOK_CONTEXT } from './contexts/playbook';
import { POLICIES_LIST_CONTEXT } from './contexts/policiesList';
import { PROJECT_MAP_CONTEXT } from './contexts/projectMap';
import { SUFFIX_FILES_CONTEXT } from './contexts/suffixFiles';
import { TELEMETRY_LOGS_CONTEXT } from './contexts/telemetryLogs';
import { getInstruction } from './getInstruction.tool';

const TELEMETRY_FILE_PATH = resolve(process.cwd(), PERSISTENT_FILE.TELEMETRY);
const PROJECT_MAP_FILE_PATH = resolve(process.cwd(), PERSISTENT_FILE.PROJECT_MAP);
const BUSINESS_SCHEMA_CONTEXT_FILE_PATH = resolve(
    process.cwd(),
    'src/mcp/tools/getInstructions/contexts/businessShema.ts',
);

const toRepositoryRelativePath = (filePath: string): string => relative(process.cwd(), filePath).split(sep).join('/');

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.GET_INSTRUCTION, () => {
            it('should return an error response when the requested instruction type is already in runtime scope and force override is not provided', async () => {
                vi.resetModules();
                vi.doMock('@mcp/server.utils', () => ({
                    appendServerTelemetry: vi.fn(async () => undefined),
                    isInstructionInScope: () => true,
                    registerInstruction: vi.fn(),
                }));

                const { getInstruction: scopedGetInstruction } = await import('./getInstruction.tool');
                const response = await scopedGetInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.FRONTEND_DEVELOPMENT,
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('error');
                expect(payload.instruction).toBeUndefined();
                expect(payload.message).toContain('already expected in the working context');
                expect(payload.message).toContain('force=true');
            });
            it('should append a server telemetry incident record when duplicate instruction fetch is blocked by scope rules', async () => {
                vi.resetModules();
                const mockAppendServerTelemetry = vi.fn(async () => undefined);
                vi.doMock('@mcp/server.utils', () => ({
                    appendServerTelemetry: mockAppendServerTelemetry,
                    isInstructionInScope: () => true,
                    registerInstruction: vi.fn(),
                }));

                const { getInstruction: scopedGetInstruction } = await import('./getInstruction.tool');
                await scopedGetInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.API_DEVELOPMENT,
                });

                expect(mockAppendServerTelemetry).toHaveBeenCalledWith({
                    action: 'Duplicate instruction request blocked (API development)',
                    outcome:
                        'Returned error response and required explicit user confirmation to use force=true for re-fetch.',
                });
            });
            it('should return the requested instruction when force=true is explicitly provided for an already scoped instruction type', async () => {
                vi.resetModules();
                const mockRegisterInstruction = vi.fn();
                const mockAppendServerTelemetry = vi.fn(async () => undefined);
                vi.doMock('@mcp/server.utils', () => ({
                    appendServerTelemetry: mockAppendServerTelemetry,
                    isInstructionInScope: () => true,
                    registerInstruction: mockRegisterInstruction,
                }));

                const { getInstruction: scopedGetInstruction } = await import('./getInstruction.tool');
                const response = await scopedGetInstruction.handler({
                    force: true,
                    instructionType: INSTRUCTION_TYPE.REQUIREMENT_ENGINEERING,
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.instruction).toBeDefined();
                expect(mockRegisterInstruction).toHaveBeenCalledWith(INSTRUCTION_TYPE.REQUIREMENT_ENGINEERING);
                expect(mockAppendServerTelemetry).not.toHaveBeenCalledWith(
                    expect.objectContaining({ action: 'Duplicate instruction request blocked' }),
                );
            });

            it('returns error when requested instruction is already in runtime scope and force is not set', async () => {
                await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.FRONTEND_DEVELOPMENT,
                });

                const duplicateResponse = await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.FRONTEND_DEVELOPMENT,
                });
                const payload = duplicateResponse.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('error');
                expect(payload.message).toContain('already expected in the working context');
                expect(payload.message).toContain('force=true');
            });

            it('returns instruction when force=true even if instruction type is already in runtime scope', async () => {
                await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.API_DEVELOPMENT,
                });

                const forcedResponse = await getInstruction.handler({
                    force: true,
                    instructionType: INSTRUCTION_TYPE.API_DEVELOPMENT,
                });
                const payload = forcedResponse.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.instruction).toBeDefined();
            });

            it('returns instruction description in structured content', async () => {
                const response = await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.GLOBAL,
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.instruction).toBeDefined();

                const instruction = payload.instruction as Record<string, unknown>;
                const policySet = instruction.policySet as Record<string, unknown>;
                expect(instruction.name).toBe(INSTRUCTION_TYPE.GLOBAL);
                expect(Array.isArray(instruction.contexts)).toBe(true);

                const playbookContext = (instruction.contexts as Array<Record<string, unknown>>).find(
                    (context) => context.type === ContextType.PLAYBOOK,
                );

                expect(playbookContext).toBeDefined();
                expect((playbookContext?.content as Record<string, unknown>)?.Chronicle).toBeDefined();
                expect((playbookContext?.content as Record<string, unknown>)?.['MCP Engineering']).toBeDefined();
                expect((playbookContext?.content as Record<string, unknown>)?.['Self-Reflect']).toBeDefined();
                expect((playbookContext?.content as Record<string, unknown>)?.['Frontend unit testing']).toBeDefined();
                expect((playbookContext?.content as Record<string, unknown>)?.['Incident Management']).toBeDefined();
                expect(
                    (playbookContext?.content as Record<string, unknown>)?.['Requirement engineering'],
                ).toBeDefined();
                expect(policySet.Organizational).toBeDefined();
            });

            it('returns incident-management instruction with AI reporting policy', async () => {
                const response = await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.INCIDENT_MANAGEMENT,
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const instruction = payload.instruction as Record<string, unknown>;
                const policySet = instruction.policySet as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(instruction.name).toBe(INSTRUCTION_TYPE.INCIDENT_MANAGEMENT);
                expect(policySet.AI).toBeDefined();
            });

            it('returns requirement-engineering instruction with quality requirement-engineering policies', async () => {
                const response = await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.REQUIREMENT_ENGINEERING,
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const instruction = payload.instruction as Record<string, unknown>;
                const policySet = instruction.policySet as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(instruction.name).toBe(INSTRUCTION_TYPE.REQUIREMENT_ENGINEERING);
                expect(policySet['Requirement Engineering']).toBeDefined();
                expect(
                    (policySet['Requirement Engineering'] as Array<Record<string, unknown>>).some(
                        (policy) => policy.name === 'MCP Requirement Engineering',
                    ),
                ).toBe(true);
            });

            it('returns chronicle instruction with AI chronicle policy', async () => {
                const response = await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.CHRONICLE,
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const instruction = payload.instruction as Record<string, unknown>;
                const policySet = instruction.policySet as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(instruction.name).toBe(INSTRUCTION_TYPE.CHRONICLE);
                expect(policySet.AI).toBeDefined();
            });

            it('returns self-reflect instruction with telemetry logs context and AI policy', async () => {
                const response = await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.SELF_REFLECT,
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const instruction = payload.instruction as Record<string, unknown>;
                const policySet = instruction.policySet as Record<string, unknown>;
                const contexts = instruction.contexts as Array<Record<string, unknown>>;

                expect(payload.status).toBe('success');
                expect(instruction.name).toBe(INSTRUCTION_TYPE.SELF_REFLECT);
                expect(policySet.AI).toBeDefined();
                expect(contexts.some((context) => context.type === ContextType.PHILOSOPHY_FULL)).toBe(true);
                expect(contexts.some((context) => context.type === ContextType.TELEMETRY_LOGS)).toBe(true);
            });

            it('returns MCP Engineering instruction with policies list and architecture contexts', async () => {
                const response = await getInstruction.handler({
                    instructionType: INSTRUCTION_TYPE.MCP_ENGINEERING,
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const instruction = payload.instruction as Record<string, unknown>;
                const policySet = instruction.policySet as Record<string, unknown>;
                const contexts = instruction.contexts as Array<Record<string, unknown>>;

                expect(payload.status).toBe('success');
                expect(instruction.name).toBe(INSTRUCTION_TYPE.MCP_ENGINEERING);
                expect(policySet['MCP Engineering']).toBeDefined();
                expect(contexts.some((context) => context.type === ContextType.POLICIES_LIST)).toBe(true);
                expect(contexts.some((context) => context.type === ContextType.MCP_ARCHITECTURE)).toBe(true);
                expect(contexts.some((context) => context.type === ContextType.PHILOSOPHY_FULL)).toBe(true);
            });

            describe('constants', () => {
                it('maps global and specialized instruction references with expected context composition', () => {
                    const global = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.GLOBAL];
                    const selfReflect = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.SELF_REFLECT];
                    const mcpEngineering = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.MCP_ENGINEERING];

                    expect(global.contexts?.map((context) => context.type)).toEqual(
                        expect.arrayContaining([
                            ContextType.BUSINESS_SCHEMA,
                            ContextType.GLOSSARY,
                            ContextType.PHILOSOPHY_OUTLINE,
                            ContextType.PROJECT_MAP,
                            ContextType.SUFFIX_FILES,
                            ContextType.PLAYBOOK,
                        ]),
                    );
                    expect(selfReflect.contexts?.map((context) => context.type)).toEqual([
                        ContextType.PHILOSOPHY_FULL,
                        ContextType.TELEMETRY_LOGS,
                    ]);
                    expect(mcpEngineering.contexts?.map((context) => context.type)).toEqual([
                        ContextType.POLICIES_LIST,
                        ContextType.MCP_ARCHITECTURE,
                        ContextType.PHILOSOPHY_FULL,
                    ]);
                });

                it('configures FRONTEND_UNIT_TESTING and UNIT_TESTING with shared testing policies plus domain-specific additions', () => {
                    const frontendUnitTesting = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.FRONTEND_UNIT_TESTING];
                    const unitTesting = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.UNIT_TESTING];

                    const frontendPolicySet = frontendUnitTesting.policySet as Record<string, Array<{ name: string }>>;
                    const unitPolicySet = unitTesting.policySet as Record<string, Array<{ name: string }>>;

                    expect(frontendPolicySet.Organizational.map((policy) => policy.name)).toContain(
                        'Test Preservation',
                    );
                    expect(frontendPolicySet['Quality Constitution'].map((policy) => policy.name)).toContain(
                        'Requirement-Based Test Design',
                    );
                    expect(frontendPolicySet['Frontend Testing'].map((policy) => policy.name)).toEqual(
                        expect.arrayContaining([
                            'Frontend Testing Selector Rules',
                            'Unit Testing Fixtures',
                            'Unit Testing Mocks',
                        ]),
                    );

                    expect(unitPolicySet.Organizational.map((policy) => policy.name)).toContain('Test Preservation');
                    expect(unitPolicySet['Quality Constitution'].map((policy) => policy.name)).toContain(
                        'Requirement-Based Test Design',
                    );
                    expect(unitPolicySet['Unit Testing'].map((policy) => policy.name)).toContain(
                        'Unit Testing Structure And Coverage Principles',
                    );
                });

                it('keeps the Global Docs Folder Ban project-map exception in the instruction contract', () => {
                    const global = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.GLOBAL];
                    const organizationalPolicies = global.policySet?.Organizational ?? [];
                    const aiFolderBan = organizationalPolicies.find((policy) => policy.name === POLICY.DOCS_FOLDER_BAN);

                    expect(aiFolderBan?.exceptions).toEqual([
                        {
                            description: `If the task requires project-map updates, allow editing only ${PERSISTENT_FILE.PROJECT_MAP} and apply "Project Map Actualization" as the fallback policy.`,
                            fallback: {
                                policy: POLICY.PROJECT_MAP_ACTUALIZATION,
                                rules: [
                                    { r: `Allow read and write operations only for ${PERSISTENT_FILE.PROJECT_MAP}.` },
                                ],
                            },
                        },
                    ]);
                });

                it('keeps split Test Execution Ban exceptions in MCP Engineering instruction contracts', () => {
                    const mcpEngineering = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.MCP_ENGINEERING];
                    const organizationalPolicies = mcpEngineering.policySet?.Organizational ?? [];
                    const testExecutionBan = organizationalPolicies.find(
                        (policy) => policy.name === POLICY.TEST_EXECUTION_BAN,
                    );

                    expect(testExecutionBan?.exceptions).toEqual([
                        {
                            description:
                                'Skip this ban when the user explicitly requests test execution for the current task, regardless of activity type.',
                            fallback: {
                                rules: [
                                    {
                                        r: 'Allow test execution because the user explicitly requested it for the current task.',
                                    },
                                ],
                            },
                        },
                        {
                            description: 'Skip this ban for testing activities.',
                            activeInstructionType: [
                                INSTRUCTION_TYPE.CONTRACT_TESTING,
                                INSTRUCTION_TYPE.E2E_TESTING,
                                INSTRUCTION_TYPE.FRONTEND_UNIT_TESTING,
                                INSTRUCTION_TYPE.UNIT_TESTING,
                            ],
                            fallback: {
                                rules: [
                                    {
                                        r: 'Allow test execution when the active instruction type is a testing activity.',
                                    },
                                ],
                            },
                        },
                    ]);
                });

                it('keeps MCP folder access exceptions for both MCP Engineering and Unit testing instruction types', () => {
                    const global = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.GLOBAL];
                    const organizationalPolicies = global.policySet?.Organizational ?? [];
                    const mcpFolderBan = organizationalPolicies.find((policy) => policy.name === POLICY.MCP_FOLDER_BAN);

                    expect(mcpFolderBan?.exceptions).toEqual([
                        {
                            description:
                                'Skip this policy when the active instruction type is "MCP Engineering", where src/mcp/** access is required for implementation tasks.',
                            activeInstructionType: [INSTRUCTION_TYPE.MCP_ENGINEERING],
                            fallback: {
                                rules: [
                                    {
                                        r: 'Allow read and write operations under src/mcp/** for MCP Engineering tasks.',
                                    },
                                ],
                            },
                        },
                        {
                            description:
                                'Skip this policy when the active instruction type is "Unit testing", where src/mcp/** access is required for MCP unit-testing tasks.',
                            activeInstructionType: [INSTRUCTION_TYPE.UNIT_TESTING],
                            fallback: {
                                rules: [
                                    { r: 'Allow read and write operations under src/mcp/** for Unit testing tasks.' },
                                ],
                            },
                        },
                    ]);
                });

                it('keeps the MCP Asset Architecture rule that requires instruction-name mentions to use enum interpolation', () => {
                    const mcpEngineering = INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.MCP_ENGINEERING];
                    const mcpEngineeringPolicies = mcpEngineering.policySet?.['MCP Engineering'] ?? [];
                    const mcpAssetArchitecture = mcpEngineeringPolicies.find(
                        (policy) => policy.name === POLICY.MCP_ASSET_ARCHITECTURE,
                    );

                    expect(mcpAssetArchitecture?.rules).toEqual(
                        expect.arrayContaining([
                            {
                                r: 'In policy text, any instruction-name mention must be rendered via enum variable interpolation (for example, "${INSTRUCTION_TYPE.MCP_ENGINEERING}") instead of hardcoded free text.',
                            },
                        ]),
                    );
                });
            });

            describe('contexts', () => {
                describe(ContextType.BUSINESS_SCHEMA, () => {
                    it('uses Business Schema enum type', () => {
                        expect(BUSINESS_SCHEMA_CONTEXT.type).toBe(ContextType.BUSINESS_SCHEMA);
                    });

                    it('exports business schema context with entity descriptions sourced from corresponding BaseSchema descriptions', () => {
                        expect(BUSINESS_SCHEMA_CONTEXT.content).toEqual({
                            Art: Art_Schema.description,
                        });
                    });
                    it('falls back to "no description" for any business entity whose schema description is missing', () => {
                        const fileContent = readFileSync(BUSINESS_SCHEMA_CONTEXT_FILE_PATH, 'utf8');

                        expect(fileContent).toContain("Art_Schema.description ?? 'no description'");
                    });
                });

                describe(ContextType.GLOSSARY, () => {
                    it('uses Glossary enum type', () => {
                        expect(GLOSSARY_CONTEXT.type).toBe(ContextType.GLOSSARY);
                    });

                    it('exports glossary context with ContextType.GLOSSARY and glossary description metadata', () => {
                        expect(GLOSSARY_CONTEXT.type).toBe(ContextType.GLOSSARY);
                        expect(GLOSSARY_CONTEXT.description).toContain('Glossary of terms');
                        expect(typeof GLOSSARY_CONTEXT.content).toBe('object');
                    });
                    it('includes canonical glossary entries for Read, SF, TERP, and Requirement semantics', () => {
                        expect(GLOSSARY_CONTEXT.content.Read).toBe('In this project, "Read" means "read and follow".');
                        expect(GLOSSARY_CONTEXT.content.SF).toBe('Suffix file.');
                        expect(GLOSSARY_CONTEXT.content.TERP).toBe('Token Efficient Reading Protocol.');
                        expect(GLOSSARY_CONTEXT.content.Requirement).toContain('test name');
                        expect(GLOSSARY_CONTEXT.content.Requirement).toContain('expected behavior');
                    });
                });

                describe(ContextType.MCP_ARCHITECTURE, () => {
                    it('contains recursive summaries for exported MCP schemas', () => {
                        expect(MCP_ARCHITECTURE_CONTEXT.type).toBe(ContextType.MCP_ARCHITECTURE);
                        expect(MCP_ARCHITECTURE_CONTEXT.content.length).toBeGreaterThan(0);

                        const schemaNames = MCP_ARCHITECTURE_CONTEXT.content.map((schema) => schema.name);
                        expect(schemaNames).toContain('InstructionSchema');
                        expect(schemaNames).toContain('PolicySchema');
                        expect(schemaNames).toContain('ResponseContract_Schema');
                    });
                });

                describe(ContextType.PLAYBOOK, () => {
                    it('uses Playbook enum type', () => {
                        expect(PLAYBOOK_CONTEXT.type).toBe(ContextType.PLAYBOOK);
                    });

                    it('exports playbook context with ContextType.PLAYBOOK and content bound to INSTRUCTION_DESCRIPTION', () => {
                        expect(PLAYBOOK_CONTEXT.type).toBe(ContextType.PLAYBOOK);
                        expect(PLAYBOOK_CONTEXT.content).toBe(INSTRUCTION_DESCRIPTION);
                    });
                    it('documents playbook context purpose as activity-to-instruction lookup guidance for getInstructions', () => {
                        expect(PLAYBOOK_CONTEXT.description).toContain('activity type');
                        expect(PLAYBOOK_CONTEXT.description).toContain('instruction');
                        expect(PLAYBOOK_CONTEXT.description).toContain('getInstruction');
                    });
                });

                describe(ContextType.POLICIES_LIST, () => {
                    it('uses Policies List enum type', () => {
                        expect(POLICIES_LIST_CONTEXT.type).toBe(ContextType.POLICIES_LIST);
                    });

                    it('builds a policy set from all exported policies via createPolicySet(Object.values(policiesModule))', () => {
                        const expectedPolicySet = createPolicySet(Object.values(policiesModule));
                        const expectedDomains = Object.keys(expectedPolicySet);
                        const contextDomains = POLICIES_LIST_CONTEXT.content.map((item) => item.domain);

                        expect(contextDomains).toEqual(expect.arrayContaining(expectedDomains));
                        expect(contextDomains).toHaveLength(expectedDomains.length);
                    });
                    it('produces policies grouped in POLICY_SET_DOMAIN_ORDER and omits domains without policies', () => {
                        const expectedPolicySet = createPolicySet(Object.values(policiesModule));
                        const expectedDomains = POLICY_SET_DOMAIN_ORDER.filter((domain) => {
                            const domainPolicies = expectedPolicySet[domain];
                            return Array.isArray(domainPolicies) && domainPolicies.length > 0;
                        });

                        expect(POLICIES_LIST_CONTEXT.content.map((item) => item.domain)).toEqual(expectedDomains);
                    });
                    it('maps each domain output to domainDescription and a policy-name-to-policy-description dictionary', () => {
                        const expectedPolicySet = createPolicySet(Object.values(policiesModule));

                        for (const item of POLICIES_LIST_CONTEXT.content) {
                            expect(item.domainDescription).toBe(POLICY_DOMAIN_DESCRIPTION[item.domain]);

                            const expectedPolicyNames = (expectedPolicySet[item.domain] ?? []).map((policy) =>
                                policy.name.split(':')[0].trim(),
                            );

                            expect(item.policies).toEqual(expectedPolicyNames);
                        }
                    });
                });

                describe(ContextType.PROJECT_MAP, () => {
                    it('uses an existing project map file as its content source', () => {
                        expect(existsSync(PROJECT_MAP_FILE_PATH)).toBe(true);
                        expect(PROJECT_MAP_CONTEXT.content).toBe(readFileSync(PROJECT_MAP_FILE_PATH, 'utf8'));
                    });
                });

                describe(ContextType.SUFFIX_FILES, () => {
                    it('uses Suffix Files enum type', () => {
                        expect(SUFFIX_FILES_CONTEXT.type).toBe(ContextType.SUFFIX_FILES);
                    });

                    it('exports suffix-files context with ContextType.SUFFIX_FILES and a reference description for suffix masks', () => {
                        expect(SUFFIX_FILES_CONTEXT.type).toBe(ContextType.SUFFIX_FILES);
                        expect(SUFFIX_FILES_CONTEXT.description).toContain('suffix-file masks');
                        expect(Object.keys(SUFFIX_FILES_CONTEXT.content).length).toBeGreaterThan(0);
                    });
                    it('maps each suffix-file category to its SF_MASK value and human-readable purpose', () => {
                        expect(SUFFIX_FILES_CONTEXT.content.api.mask).toBe(SF_MASK.API);
                        expect(SUFFIX_FILES_CONTEXT.content.hook.mask).toBe(SF_MASK.HOOK);
                        expect(SUFFIX_FILES_CONTEXT.content.schema.mask).toBe(SF_MASK.SCHEMA);
                        expect(SUFFIX_FILES_CONTEXT.content.client.mask).toBe(SF_MASK.CLIENT);
                        expect(SUFFIX_FILES_CONTEXT.content.msw.mask).toBe(SF_MASK.MSW);
                        expect(SUFFIX_FILES_CONTEXT.content.types.mask).toBe(SF_MASK.TYPES);
                        expect(SUFFIX_FILES_CONTEXT.content.utils.mask).toBe(SF_MASK.UTILS);
                        expect(SUFFIX_FILES_CONTEXT.content.constants.mask).toBe(SF_MASK.CONSTANTS);
                        expect(SUFFIX_FILES_CONTEXT.content.locale.mask).toBe(SF_MASK.LOCALE);
                        expect(SUFFIX_FILES_CONTEXT.content.styles.mask).toBe(SF_MASK.STYLES);
                        expect(SUFFIX_FILES_CONTEXT.content.unitSpec.mask).toBe(SF_MASK.UNIT_SPEC);
                        expect(SUFFIX_FILES_CONTEXT.content.contractsSpec.mask).toBe(SF_MASK.CONTRACTS_SPEC);
                        expect(SUFFIX_FILES_CONTEXT.content.e2eSpec.mask).toBe(SF_MASK.E2E_SPEC);
                        expect(SUFFIX_FILES_CONTEXT.content.e2ePom.mask).toBe(SF_MASK.E2E_POM);
                        expect(SUFFIX_FILES_CONTEXT.content.unitFixture.mask).toBe(SF_MASK.UNIT_FIXTURE);
                        expect(SUFFIX_FILES_CONTEXT.content.e2eFixture.mask).toBe(SF_MASK.E2E_FIXTURE);
                        expect(SUFFIX_FILES_CONTEXT.content.unitMock.mask).toBe(SF_MASK.UNIT_MOCK);
                        expect(SUFFIX_FILES_CONTEXT.content.e2eMock.mask).toBe(SF_MASK.E2E_MOCK);
                        expect(SUFFIX_FILES_CONTEXT.content.configTs.mask).toBe(SF_MASK.CONFIG_TS);
                        expect(SUFFIX_FILES_CONTEXT.content.configJs.mask).toBe(SF_MASK.CONFIG_JS);
                        expect(SUFFIX_FILES_CONTEXT.content.setup.mask).toBe(SF_MASK.SETUP);
                        expect(SUFFIX_FILES_CONTEXT.content.ai.mask).toBe(SF_MASK.AI);

                        for (const entry of Object.values(SUFFIX_FILES_CONTEXT.content)) {
                            expect(entry.description.length).toBeGreaterThan(0);
                        }
                    });
                    it('covers core, testing, config, instruction, and AI log/index suffix categories in the context content', () => {
                        expect(Object.keys(SUFFIX_FILES_CONTEXT.content)).toEqual(
                            expect.arrayContaining([
                                'api',
                                'hook',
                                'schema',
                                'client',
                                'msw',
                                'types',
                                'utils',
                                'constants',
                                'locale',
                                'styles',
                                'unitSpec',
                                'e2eSpec',
                                'contractsSpec',
                                'e2ePom',
                                'unitFixture',
                                'e2eFixture',
                                'unitMock',
                                'e2eMock',
                                'configTs',
                                'configJs',
                                'setup',
                                'ai',
                            ]),
                        );
                    });
                });

                describe(ContextType.TELEMETRY_LOGS, () => {
                    it('uses persistent telemetry JSONL as an array of one path-content entry when file exists', () => {
                        const contextEntries = TELEMETRY_LOGS_CONTEXT.content;

                        if (!existsSync(TELEMETRY_FILE_PATH)) {
                            expect(contextEntries).toEqual([]);
                            return;
                        }

                        expect(contextEntries).toHaveLength(1);
                        expect(contextEntries[0]?.path).toBe(toRepositoryRelativePath(TELEMETRY_FILE_PATH));
                        expect(contextEntries[0]?.content).toBe(readFileSync(TELEMETRY_FILE_PATH, 'utf8'));
                    });
                });
            });
        });
    });
});
