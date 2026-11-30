import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { z } from 'zod';

import { Users_Table } from '@tables/restricted';
import type { RefinementConfig } from '@db-types/safe';

import { refinementEngine } from './refinementEngine.utils';

describe('Utils', () => {
    describe('refinementEngine', () => {
        test('returns object with refine property', () => {
            const config: RefinementConfig = {};
            const result = refinementEngine(config);

            assert.ok(result);
            assert.ok('refine' in result);
        });

        test('refine contains db property', () => {
            const config: RefinementConfig = {};
            const result = refinementEngine(config);

            assert.ok(result.refine);
            assert.ok('db' in result.refine);
        });

        test('refine contains zod property', () => {
            const config: RefinementConfig = {};
            const result = refinementEngine(config);

            assert.ok(result.refine);
            assert.ok('zod' in result.refine);
        });

        test('returns object with correct structure', () => {
            const config: RefinementConfig = {};
            const result = refinementEngine(config);

            assert.ok(result.refine);
            assert.ok(typeof result.refine.db === 'function');
            assert.ok(typeof result.refine.zod === 'function');
        });

        test('refine.db returns function', () => {
            const config: RefinementConfig = {};
            const result = refinementEngine(config);
            const dbFunc = result.refine.db;

            assert.ok(typeof dbFunc === 'function');
        });

        test('refine.zod returns function', () => {
            const config: RefinementConfig = {};
            const result = refinementEngine(config);
            const zodFunc = result.refine.zod;

            assert.ok(typeof zodFunc === 'function');
        });

        test('with empty config returns valid structure', () => {
            const config: RefinementConfig = {};
            const result = refinementEngine(config);

            assert.ok(result.refine);
            assert.ok(result.refine.db);
            assert.ok(result.refine.zod);
        });

        test('can be called multiple times', () => {
            const config: RefinementConfig = {};
            const result1 = refinementEngine(config);
            const result2 = refinementEngine(config);

            assert.ok(result1);
            assert.ok(result2);
            assert.ok(result1.refine.db);
            assert.ok(result2.refine.db);
        });

        test('db with string minLength refinement returns checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    minLength: 3,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with string maxLength refinement returns checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    maxLength: 50,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with string enum refinement returns checks', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'string',
                    enum: ['admin', 'user', 'guest'],
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ bio: Users_Table.bio });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with string regex refinement returns checks', () => {
            const config: RefinementConfig = {
                email: {
                    type: 'string',
                    regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ email: Users_Table.email });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with string minLength and trim returns checks with trim', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    minLength: 3,
                    normalize: { trim: true },
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with string maxLength and trim returns checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    maxLength: 50,
                    normalize: { trim: true },
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with string multiple refinements returns multiple checks', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 50,
                    regex: /^[a-z]+$/,
                    enum: ['alice', 'bob', 'charlie'],
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ bio: Users_Table.bio });

            assert.ok(Array.isArray(checks));
            assert.equal(checks.length, 4);
        });

        // Number refinement tests
        test('db with number min refinement returns checks', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'number',
                    min: 0,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ bio: Users_Table.bio });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with number max refinement returns checks', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'number',
                    max: 150,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ bio: Users_Table.bio });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with number min and max refinement returns multiple checks', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'number',
                    min: 0,
                    max: 150,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ bio: Users_Table.bio });

            assert.ok(Array.isArray(checks));
            assert.equal(checks.length, 2);
        });

        // Array refinement tests
        test('db with array minItems refinement returns checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    minItems: 1,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with array maxItems refinement returns checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    maxItems: 10,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('db with array minItems and maxItems refinement returns multiple checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 10,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
            assert.equal(checks.length, 2);
        });

        // Error handling tests
        test('db throws error when column not found in table', () => {
            const config: RefinementConfig = {
                missingField: {
                    type: 'string',
                    minLength: 1,
                },
            };
            const result = refinementEngine(config);

            assert.throws(() => {
                result.refine.db({ bio: Users_Table.bio });
            }, /Refinement config contains "missingField", but the Drizzle table does not contain this column/);
        });

        test('zod throws error when called before db', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                },
            };
            const result = refinementEngine(config);

            assert.throws(() => {
                result.refine.zod();
            }, /refine\.zod\(\) cannot be called before refine\.db\(table\)/);
        });

        test('zod throws error when field not found in table', () => {
            const config: RefinementConfig = {
                missingField: {
                    type: 'string',
                },
            };
            const result = refinementEngine(config);

            assert.throws(() => {
                result.refine.db({ bio: Users_Table.bio });
            }, /Refinement config contains "missingField", but the Drizzle table does not contain this column/);
        });

        // Zod refinement tests
        test('zod with string normalize returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    normalize: { trim: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
            assert.ok(typeof refinements.displayName === 'function');
        });;

        test('zod with string validateAs returns refinement object', () => {
            const config: RefinementConfig = {
                email: {
                    type: 'string',
                    validateAs: { trim: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ email: Users_Table.email });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('email' in refinements);
            assert.ok(typeof refinements.email === 'function');

            // Actually call the refinement function with a Zod schema
            const testSchema = z.string();
            const refinedSchema = (refinements.email as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with string format email returns refinement object', () => {
            const config: RefinementConfig = {
                email: {
                    type: 'string',
                    format: 'email',
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ email: Users_Table.email });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('email' in refinements);
        });

        test('zod with string format url returns refinement object', () => {
            const config: RefinementConfig = {
                avatar: {
                    type: 'string',
                    format: 'url',
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ avatar: Users_Table.avatar });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('avatar' in refinements);
        });

        test('zod with string enum returns refinement object', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'string',
                    enum: ['admin', 'user', 'guest'],
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ bio: Users_Table.bio });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('bio' in refinements);
        });

        test('zod with string minLength returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    minLength: 3,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
        });

        test('zod with string maxLength returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    maxLength: 50,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
        });

        test('zod with string regex returns refinement object', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'string',
                    regex: /^[a-z0-9_]+$/,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ bio: Users_Table.bio });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('bio' in refinements);
        });

        test('zod with number min returns refinement object', () => {
            const config: RefinementConfig = {
                avatar: {
                    type: 'number',
                    min: 0,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ avatar: Users_Table.avatar });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('avatar' in refinements);
            assert.ok(typeof refinements.avatar === 'function');
        });

        test('zod with number max returns refinement object', () => {
            const config: RefinementConfig = {
                avatar: {
                    type: 'number',
                    max: 150,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ avatar: Users_Table.avatar });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('avatar' in refinements);
        });

        test('zod with number min and max returns refinement object', () => {
            const config: RefinementConfig = {
                avatar: {
                    type: 'number',
                    min: 0,
                    max: 150,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ avatar: Users_Table.avatar });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('avatar' in refinements);
        });

        test('zod with array minItems returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    minItems: 1,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
            assert.ok(typeof refinements.displayName === 'function');
        });

        test('zod with array maxItems returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    maxItems: 10,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
        });

        test('zod with array noDuplicates returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    noDuplicates: true,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
        });

        test('zod with array items string refinement returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    items: {
                        type: 'string',
                        minLength: 2,
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
        });

        test('zod with array items number refinement returns refinement object', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'array',
                    items: {
                        type: 'number',
                        min: 0,
                        max: 100,
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ bio: Users_Table.bio });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('bio' in refinements);
        });

        test('zod with multiple string fields returns refinement object for each', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    minLength: 1,
                },
                email: {
                    type: 'string',
                    minLength: 1,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName, email: Users_Table.email });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
            assert.ok('email' in refinements);
        });

        test('zod with array noDuplicates and string items returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'array',
                    noDuplicates: true,
                    items: {
                        type: 'string',
                        normalize: { trim: true },
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
        });

        test('zod with string minLength and maxLength returns refinement object', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    minLength: 8,
                    maxLength: 100,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ displayName: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('displayName' in refinements);
        });

        test('zod with complex string refinement returns refinement object', () => {
            const config: RefinementConfig = {
                email: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 254,
                    regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    normalize: { lowercase: true, trim: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ email: Users_Table.email });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('email' in refinements);
        });

        test('zod with string uppercase transform returns refinement object', () => {
            const config: RefinementConfig = {
                bio: {
                    type: 'string',
                    normalize: { uppercase: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ bio: Users_Table.bio });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('bio' in refinements);
        });

        test('zod with string validateAs uppercase transform returns refinement object', () => {
            const config: RefinementConfig = {
                email: {
                    type: 'string',
                    validateAs: { uppercase: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ email: Users_Table.email });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('email' in refinements);
        });

        test('zod with string validateAs lowercase transform returns refinement object', () => {
            const config: RefinementConfig = {
                email: {
                    type: 'string',
                    validateAs: { lowercase: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ email: Users_Table.email });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('email' in refinements);
        });

        test('zod with string with all options combined', () => {
            const config: RefinementConfig = {
                username: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 30,
                    regex: /^[a-z0-9_]+$/,
                    enum: ['alice', 'bob', 'charlie'],
                    format: 'email',
                    normalize: { trim: true, lowercase: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ username: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('username' in refinements);
        });

        test('zod with array items string with normalize', () => {
            const config: RefinementConfig = {
                tags: {
                    type: 'array',
                    items: {
                        type: 'string',
                        normalize: { trim: true, uppercase: true },
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ tags: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('tags' in refinements);
        });

        test('zod with array noDuplicates with lowercase transform', () => {
            const config: RefinementConfig = {
                tags: {
                    type: 'array',
                    noDuplicates: true,
                    items: {
                        type: 'string',
                        normalize: { lowercase: true },
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ tags: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('tags' in refinements);
        });

        test('db with string with validateAs returns checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    validateAs: { trim: true },
                    minLength: 2,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({ displayName: Users_Table.displayName });

            assert.ok(Array.isArray(checks));
        });

        test('zod with string format with normalize', () => {
            const config: RefinementConfig = {
                email: {
                    type: 'string',
                    format: 'email',
                    normalize: { trim: true, lowercase: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ email: Users_Table.email });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('email' in refinements);
        });

        test('zod with array maxItems and minItems', () => {
            const config: RefinementConfig = {
                tags: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 5,
                    items: {
                        type: 'string',
                        minLength: 1,
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ tags: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('tags' in refinements);
        });

        test('db with multiple field types returns all checks', () => {
            const config: RefinementConfig = {
                displayName: {
                    type: 'string',
                    minLength: 2,
                },
                bio: {
                    type: 'array',
                    minItems: 0,
                },
                avatar: {
                    type: 'number',
                    min: 0,
                },
            };
            const result = refinementEngine(config);
            const checks = result.refine.db({
                displayName: Users_Table.displayName,
                bio: Users_Table.bio,
                avatar: Users_Table.avatar,
            });

            assert.ok(Array.isArray(checks));
            assert.ok(checks.length > 0);
        });

        test('zod with string uppercase and regex combined', () => {
            const config: RefinementConfig = {
                username: {
                    type: 'string',
                    regex: /^[A-Z0-9_]+$/,
                    normalize: { uppercase: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ username: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('username' in refinements);
        });

        test('zod with string uppercase only', () => {
            const config: RefinementConfig = {
                name: {
                    type: 'string',
                    normalize: { uppercase: true },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ name: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('name' in refinements);
        });

        test('zod with string regex without transform', () => {
            const config: RefinementConfig = {
                code: {
                    type: 'string',
                    regex: /^[0-9]{3}-[0-9]{3}-[0-9]{4}$/,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ code: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('code' in refinements);

            // Actually call the refinement to exercise the code
            const testSchema = z.string();
            const refinedSchema = (refinements.code as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with array noDuplicates with uppercase transform', () => {
            const config: RefinementConfig = {
                tags: {
                    type: 'array',
                    noDuplicates: true,
                    items: {
                        type: 'string',
                        normalize: { uppercase: true },
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ tags: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('tags' in refinements);

            // Call the refinement function
            const testSchema = z.array(z.string());
            const refinedSchema = (refinements.tags as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with string with all combination of validations', () => {
            const config: RefinementConfig = {
                username: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 30,
                    enum: ['alice', 'bob', 'charlie'],
                    format: 'email',
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ username: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('username' in refinements);

            const testSchema = z.string();
            const refinedSchema = (refinements.username as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with string format url with minLength', () => {
            const config: RefinementConfig = {
                website: {
                    type: 'string',
                    format: 'url',
                    minLength: 10,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ website: Users_Table.avatar });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            assert.ok('website' in refinements);

            const testSchema = z.string();
            const refinedSchema = (refinements.website as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with string with normalize trim only', () => {
            const config: RefinementConfig = {
                description: {
                    type: 'string',
                    normalize: { trim: true },
                    minLength: 5,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ description: Users_Table.bio });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            const testSchema = z.string();
            const refinedSchema = (refinements.description as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with string validateAs with minLength and lowercase', () => {
            const config: RefinementConfig = {
                username: {
                    type: 'string',
                    validateAs: { lowercase: true },
                    minLength: 3,
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ username: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            const testSchema = z.string();
            const refinedSchema = (refinements.username as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with array with number items refinement', () => {
            const config: RefinementConfig = {
                scores: {
                    type: 'array',
                    minItems: 2,
                    maxItems: 5,
                    items: {
                        type: 'number',
                        min: 0,
                        max: 100,
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ scores: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            const testSchema = z.array(z.number());
            const refinedSchema = (refinements.scores as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });

        test('zod with array noDuplicates with validateAs items', () => {
            const config: RefinementConfig = {
                tags: {
                    type: 'array',
                    noDuplicates: true,
                    items: {
                        type: 'string',
                        validateAs: { trim: true, lowercase: true },
                    },
                },
            };
            const result = refinementEngine(config);
            result.refine.db({ tags: Users_Table.displayName });
            const refinements = result.refine.zod();

            assert.ok(refinements);
            const testSchema = z.array(z.string());
            const refinedSchema = (refinements.tags as (s: typeof testSchema) => typeof testSchema)(testSchema);
            assert.ok(refinedSchema);
        });
    });
});
