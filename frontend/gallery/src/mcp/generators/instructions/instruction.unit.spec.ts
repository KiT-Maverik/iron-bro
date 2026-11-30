import { access, readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { afterEach, describe, expect, it, vi } from '@jest/globals';

import { PERSISTENT_FILE } from '@mcp/constants';
import { InstructionSchema } from '@mcp/schemas';
import { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
import { INSTRUCTION_REFERENCE } from '@mcp/tools/getInstructions/constants';

import { instructionToMarkdown } from './instruction.utils';

describe('MCP', () => {
    describe('generators', () => {
        afterEach(() => {
            vi.doUnmock('node:fs/promises');
            vi.resetModules();
            vi.clearAllMocks();
        });

        describe('utils', () => {
            describe('instructionToMarkdown', () => {
                it('renders structured context fields for instruction markdown output', () => {
                    const instruction = InstructionSchema.parse(INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.GLOBAL]);

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain(
                        'Regulates all activities in the repository. Its policies apply to every task, and every specialized instruction must extend this instruction rather than contradict it.',
                    );
                    expect(markdown).toContain('## Context');
                    expect(markdown).toContain('### Business Schema');
                    expect(markdown).toContain('### Playbook');
                    expect(markdown).toContain(
                        'Catalog of standardized instructions grouped by activity type so an agent can identify which instruction to fetch for a given task via "getInstruction" tool.',
                    );
                    expect(markdown).toContain(
                        '- Global: Regulates all activities in the repository. Its policies apply to every task, and every specialized instruction must extend this instruction rather than contradict it.',
                    );
                    expect(markdown).toContain(
                        'Set of business entities that interact with each other within this project.',
                    );
                    expect(markdown).toContain('## Policies');
                    expect(markdown).toContain('### Organizational');
                    expect(markdown).toContain('#### Self Control');
                });

                it('renders the Global markdown with docs-folder project-map and MCP folder exceptions', () => {
                    const instruction = InstructionSchema.parse(INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.GLOBAL]);

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain('#### Docs Folder Ban');
                    expect(markdown).toContain(
                        `- If the task requires project-map updates, allow editing only ${PERSISTENT_FILE.PROJECT_MAP} and apply "Project Map Actualization" as the fallback policy.`,
                    );
                    expect(markdown).toContain('- fallback policy: `Project Map Actualization`');
                    expect(markdown).toContain(
                        `    - Allow read and write operations only for ${PERSISTENT_FILE.PROJECT_MAP}.`,
                    );

                    expect(markdown).toContain('#### MCP Folder Ban');
                    expect(markdown).toContain(
                        '- Skip this policy when the active instruction type is "MCP Engineering", where src/mcp/** access is required for implementation tasks.',
                    );
                    expect(markdown).toContain(
                        '- Skip this policy when the active instruction type is "Unit testing", where src/mcp/** access is required for MCP unit-testing tasks.',
                    );
                    expect(markdown).toContain('    - `MCP Engineering`');
                    expect(markdown).toContain('    - `Unit testing`');
                });

                it('renders MCP Engineering markdown with split Test Execution Ban exceptions', () => {
                    const instruction = InstructionSchema.parse(
                        INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.MCP_ENGINEERING],
                    );

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain('#### Test Execution Ban');
                    expect(markdown).toContain(
                        '- Skip this ban when the user explicitly requests test execution for the current task, regardless of activity type.',
                    );
                    expect(markdown).toContain('- Skip this ban for testing activities.');
                    expect(markdown).toContain('    - `Contract testing`');
                    expect(markdown).toContain('    - `E2E testing`');
                    expect(markdown).toContain('    - `Frontend unit testing`');
                    expect(markdown).toContain('    - `Unit testing`');
                });

                it('renders chronicle instruction with AI domain policies', () => {
                    const instruction = InstructionSchema.parse(INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.CHRONICLE]);

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain('# Chronicle');
                    expect(markdown).toContain('### AI');
                    expect(markdown).toContain('#### AI Chronicle');
                });

                it('renders self-reflect instruction with telemetry logs context and AI policy', () => {
                    const instruction = InstructionSchema.parse(INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.SELF_REFLECT]);

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain('# Self-Reflect');
                    expect(markdown).toContain('### Telemetry Logs');
                    expect(markdown).toContain('### AI');
                    expect(markdown).toContain('#### Analyzing Telemetry Logs');
                });

                it('renders MCP Engineering instruction with Policies List context and MCP Engineering policy domain', () => {
                    const instruction = InstructionSchema.parse(
                        INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.MCP_ENGINEERING],
                    );

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain('# MCP Engineering');
                    expect(markdown).toContain('### Policies List');
                    expect(markdown).toContain('### MCP Architecture');
                    expect(markdown).toContain('### MCP Engineering');
                    expect(markdown).toContain('#### MCP Asset Architecture');
                    expect(markdown).toContain('#### MCP Generators');
                });

                it('renders MCP Asset Architecture rule that requires instruction-name enum interpolation', () => {
                    const instruction = InstructionSchema.parse(
                        INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.MCP_ENGINEERING],
                    );

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain(
                        '5. In policy text, any instruction-name mention must be rendered via enum variable interpolation (for example, "${INSTRUCTION_TYPE.MCP_ENGINEERING}") instead of hardcoded free text.',
                    );
                });

                it('renders Frontend Development markdown with page-level refetch-on-mount hook guidance', () => {
                    const instruction = InstructionSchema.parse(
                        INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.FRONTEND_DEVELOPMENT],
                    );

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).toContain(
                        'For hooks consumed at route-level pages, prefer mount refresh behavior by setting refetchOnMount: true and keep refetchOnWindowFocus disabled unless that page has an explicit focus-refresh requirement.',
                    );
                });

                it('renders API Development markdown without context section after API architecture context retirement', () => {
                    const instruction = InstructionSchema.parse(
                        INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.API_DEVELOPMENT],
                    );

                    const markdown = instructionToMarkdown(instruction);

                    expect(markdown).not.toContain('## Context');
                    expect(markdown).toContain('## Policies');
                });
            });

            describe('generate-instruction-docs', () => {
                it('generates one instruction markdown file per instruction type in kebab-case .ai.md format', async () => {
                    const mkdirMock = vi.fn(async () => undefined);
                    const writeFileMock = vi.fn(async () => undefined);

                    vi.doMock('node:fs/promises', async (importOriginal) => {
                        const actual = await importOriginal<typeof import('node:fs/promises')>();

                        return {
                            ...actual,
                            default: {
                                ...(actual as unknown as { default?: object }).default,
                                ...actual,
                                mkdir: mkdirMock,
                                writeFile: writeFileMock,
                            },
                            mkdir: mkdirMock,
                            writeFile: writeFileMock,
                        };
                    });

                    const { generateInstructionDocs } = await import('./instruction.generator');
                    await generateInstructionDocs();

                    const instructionTypes = Object.values(INSTRUCTION_TYPE);

                    expect(mkdirMock).toHaveBeenCalledTimes(1);
                    expect(writeFileMock).toHaveBeenCalledTimes(instructionTypes.length);

                    for (const instructionType of instructionTypes) {
                        const kebabCaseFileName = `${instructionType.toLowerCase().replace(/\s+/g, '-')}.ai.md`;

                        expect(writeFileMock).toHaveBeenCalledWith(
                            expect.stringContaining(kebabCaseFileName),
                            expect.any(String),
                            'utf8',
                        );
                    }
                });

                it('should write markdown content that includes both policy sections and context sections for every generated instruction file', async () => {
                    const { generateInstructionDocs } = await import('./instruction.generator');
                    await generateInstructionDocs();

                    const globalDocPath = resolve(process.cwd(), 'docs/generated/instructions/global.ai.md');
                    const firstMarkdown = await readFile(globalDocPath, 'utf8');
                    expect(firstMarkdown).toContain('## Context');
                    expect(firstMarkdown).toContain('## Policies');
                });

                it('should create output directory recursively before first write when instruction docs folder does not exist', async () => {
                    const { generateInstructionDocs } = await import('./instruction.generator');
                    await generateInstructionDocs();

                    await expect(
                        access(resolve(process.cwd(), 'docs/generated/instructions/global.ai.md')),
                    ).resolves.toBeUndefined();
                });

                it('should generate context docs markdown files grouped by instruction context type in deterministic order', async () => {
                    const { generateContextDocs } = await import('../context/contextDocs.generator');
                    await generateContextDocs();

                    const generatedPaths = await readdir(resolve(process.cwd(), 'docs/generated/context'));
                    expect(generatedPaths.length).toBeGreaterThan(0);
                    expect(generatedPaths).toEqual(
                        [...generatedPaths].sort((left, right) => left.localeCompare(right)),
                    );
                });
            });
        });
    });
});
