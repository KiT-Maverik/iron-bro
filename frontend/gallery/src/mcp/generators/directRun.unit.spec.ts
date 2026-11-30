import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { describe, expect, it, jest } from '@jest/globals';

import { bootstrapContextGeneratorDirectRun } from './context/contextDocs.generator';
import { bootstrapInstructionGeneratorDirectRun } from './instructions/instruction.generator';

const DirectRun_FX = {
    mocks: {
        createRejectedRun: (error: unknown) => jest.fn(async () => Promise.reject(error)),
        createSpies: () => ({
            error: jest.fn(),
            exit: jest.fn(),
            run: jest.fn(async () => undefined),
        }),
    },
    testData: {
        contextGeneratorPath: resolve(process.cwd(), 'src/mcp/generators/context/contextDocs.generator.ts'),
        instructionGeneratorPath: resolve(process.cwd(), 'src/mcp/generators/instructions/instruction.generator.ts'),
        nonDirectPath: resolve(process.cwd(), 'src/mcp/generators/not-direct-run.ts'),
    },
};

const flushMicrotasks = async () => {
    await Promise.resolve();
    await Promise.resolve();
};

describe('MCP', () => {
    describe('generators', () => {
        describe('generateInstructionDocs', () => {
            it('declares direct-run guard and canonical failure handler for instruction docs generation', async () => {
                const source = await readFile(
                    resolve(process.cwd(), 'src/mcp/generators/instructions/instruction.generator.ts'),
                    'utf8',
                );

                expect(source).toContain('bootstrapInstructionGeneratorDirectRun');
                expect(source).toContain('Failed to generate instruction markdown files.');
                expect(source).toContain('process.exit(code);');
                expect(source).toContain('if (isDirectRun) {');
            });

            it('does not run instruction generator when current process is not a direct-run invocation', () => {
                const { error, exit, run } = DirectRun_FX.mocks.createSpies();

                const started = bootstrapInstructionGeneratorDirectRun({
                    argvPath: DirectRun_FX.testData.nonDirectPath,
                    error,
                    exit,
                    modulePath: DirectRun_FX.testData.instructionGeneratorPath,
                    run,
                });

                expect(started).toBe(false);
                expect(run).not.toHaveBeenCalled();
                expect(error).not.toHaveBeenCalled();
                expect(exit).not.toHaveBeenCalled();
            });

            it('writes canonical error logs and exits with code 1 when direct-run instruction generation fails', async () => {
                const errorCause = new Error('instruction generation failed');
                const run = DirectRun_FX.mocks.createRejectedRun(errorCause);
                const { error, exit } = DirectRun_FX.mocks.createSpies();

                const started = bootstrapInstructionGeneratorDirectRun({
                    argvPath: DirectRun_FX.testData.instructionGeneratorPath,
                    error,
                    exit,
                    modulePath: DirectRun_FX.testData.instructionGeneratorPath,
                    run,
                });

                expect(started).toBe(true);
                await flushMicrotasks();
                expect(error).toHaveBeenNthCalledWith(1, 'Failed to generate instruction markdown files.');
                expect(error).toHaveBeenNthCalledWith(2, errorCause);
                expect(exit).toHaveBeenCalledWith(1);
            });
        });

        describe('generateCoverageDocs', () => {
            it('declares direct-run guard and canonical failure handler for coverage docs generation', async () => {
                const source = await readFile(
                    resolve(process.cwd(), 'src/mcp/generators/coverage/coverage.generator.ts'),
                    'utf8',
                );

                expect(source).toContain('generateCoverageDocs().catch(error => {');
                expect(source).toContain('Failed to generate coverage docs.');
                expect(source).toContain('process.exit(1);');
                expect(source).toContain('if (isDirectRun) {');
            });
        });

        describe('generateContextDocs', () => {
            it('declares direct-run guard and canonical failure handler for context docs generation', async () => {
                const source = await readFile(
                    resolve(process.cwd(), 'src/mcp/generators/context/contextDocs.generator.ts'),
                    'utf8',
                );

                expect(source).toContain('bootstrapContextGeneratorDirectRun');
                expect(source).toContain('Failed to generate standalone context markdown files.');
                expect(source).toContain('process.exit(code);');
                expect(source).toContain('if (isDirectRun) {');
            });

            it('does not run context generator when current process is not a direct-run invocation', () => {
                const { error, exit, run } = DirectRun_FX.mocks.createSpies();

                const started = bootstrapContextGeneratorDirectRun({
                    argvPath: DirectRun_FX.testData.nonDirectPath,
                    error,
                    exit,
                    modulePath: DirectRun_FX.testData.contextGeneratorPath,
                    run,
                });

                expect(started).toBe(false);
                expect(run).not.toHaveBeenCalled();
                expect(error).not.toHaveBeenCalled();
                expect(exit).not.toHaveBeenCalled();
            });

            it('writes canonical error logs and exits with code 1 when direct-run context generation fails', async () => {
                const errorCause = new Error('context generation failed');
                const run = DirectRun_FX.mocks.createRejectedRun(errorCause);
                const { error, exit } = DirectRun_FX.mocks.createSpies();

                const started = bootstrapContextGeneratorDirectRun({
                    argvPath: DirectRun_FX.testData.contextGeneratorPath,
                    error,
                    exit,
                    modulePath: DirectRun_FX.testData.contextGeneratorPath,
                    run,
                });

                expect(started).toBe(true);
                await flushMicrotasks();
                expect(error).toHaveBeenNthCalledWith(1, 'Failed to generate standalone context markdown files.');
                expect(error).toHaveBeenNthCalledWith(2, errorCause);
                expect(exit).toHaveBeenCalledWith(1);
            });
        });
    });
});
