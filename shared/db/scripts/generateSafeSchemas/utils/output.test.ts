import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, test } from 'node:test';

import { pgTable, text } from 'drizzle-orm/pg-core';
import { z } from 'zod';

import { fromTable } from './fromTable';
import {
    buildGeneratedEntitySchemaFiles,
    buildGeneratedFileContent,
    getSchemaEntries,
    isGeneratedEntitySchemaFile,
    outputDir,
    resolveOutputFilePath,
} from './output';

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        describe('Utils', () => {
            describe('isGeneratedEntitySchemaFile', () => {
                test('matches generated schema files', () => {
                    assert.equal(isGeneratedEntitySchemaFile('art.schema.ts'), true);
                });

                test('rejects unrelated files', () => {
                    assert.equal(isGeneratedEntitySchemaFile('art.ts'), false);
                });
            });

            describe('resolveOutputFilePath', () => {
                test('resolves inside outputDir', () => {
                    assert.equal(resolveOutputFilePath('art.schema.ts'), path.join(outputDir, 'art.schema.ts'));
                });
            });

            describe('getSchemaEntries', () => {
                test('filters to schema exports and sorts them by name', () => {
                    const result = getSchemaEntries({
                        Zeta_Value: 1,
                        B_Schema: 2,
                        A_Schema: 3,
                    });

                    assert.deepEqual(result, [
                        ['A_Schema', 3],
                        ['B_Schema', 2],
                    ]);
                });

                test('expands fromTable sources into insert and select schema exports', () => {
                    const Demo_Table = pgTable('demo', {
                        title: text('title').notNull(),
                    });

                    const result = getSchemaEntries({
                        Demo_Schemas: fromTable('Demo', Demo_Table),
                    });

                    assert.deepEqual(
                        result.map(([exportName]) => exportName),
                        ['Demo_Insert_Schema', 'Demo_Select_Schema'],
                    );
                });
            });

            describe('buildGeneratedFileContent', () => {
                test('renders base imports and schema code', () => {
                    const content = buildGeneratedFileContent(['export const X = z.string();']);

                    assert.match(content, /import type \{ ZodType \} from 'zod';/);
                    assert.match(content, /import \{ z \} from 'zod';/);
                    assert.match(content, /export const X = z\.string\(\);/);
                });

                test('includes network and db type imports when requested', () => {
                    const content = buildGeneratedFileContent(['export const X = z.string();'], true, ['Art']);

                    assert.match(content, /DatabaseAsNetworkPayload/);
                    assert.match(content, /Art_Insert, Art_Select/);
                });
            });

            describe('buildGeneratedEntitySchemaFiles', () => {
                test('generates base select insert request and response exports for entity with dates', () => {
                    const files = buildGeneratedEntitySchemaFiles([
                        [
                            'Art_Insert_Schema',
                            z.object({
                                id: z.string(),
                                createdAt: z.date().optional(),
                                modifiedAt: z.date().nullable().optional(),
                                title: z.string(),
                            }),
                        ],
                        [
                            'Art_Select_Schema',
                            z.object({
                                id: z.string(),
                                createdAt: z.date(),
                                modifiedAt: z.date().nullable(),
                                title: z.string(),
                            }),
                        ],
                    ]);

                    assert.equal(files.length, 1);
                    assert.equal(files[0].fileName, 'art.schema.ts');
                    assert.match(files[0].content, /export const Art_Insert_Schema =/);
                    assert.match(files[0].content, /export const Art_Select_Schema =/);
                    assert.match(files[0].content, /export const Art_Request_Schema = Art_Insert_Schema/);
                    assert.match(files[0].content, /export const Art_Response_Schema = Art_Select_Schema/);
                    assert.match(files[0].content, /z\.iso\.datetime\(\{offset: true\}\)\.optional\(\)/);
                    assert.match(files[0].content, /z\.iso\.datetime\(\{offset: true\}\)\.nullable\(\)/);
                    assert.deepEqual(files[0].satisfyTypes, {
                        Art_Request_Schema: 'DatabaseAsNetworkPayload<Art_Insert>',
                        Art_Response_Schema: 'DatabaseAsNetworkPayload<Art_Select>',
                    });
                });

                test('keeps entities without date fields as plain select and insert exports', () => {
                    const files = buildGeneratedEntitySchemaFiles([
                        ['User_Insert_Schema', z.object({ id: z.string(), name: z.string() })],
                        ['User_Select_Schema', z.object({ id: z.string(), name: z.string() })],
                    ]);

                    assert.equal(files.length, 1);
                    assert.equal(files[0].fileName, 'user.schema.ts');
                    assert.doesNotMatch(files[0].content, /User_Request_Schema/);
                    assert.doesNotMatch(files[0].content, /User_Response_Schema/);
                });

                test('throws when entity name cannot be derived', () => {
                    assert.throws(
                        () => buildGeneratedEntitySchemaFiles([['Broken_Schema', z.string()]]),
                        /Unable to derive entity name from schema export Broken_Schema/,
                    );
                });
            });
        });
    });
});
