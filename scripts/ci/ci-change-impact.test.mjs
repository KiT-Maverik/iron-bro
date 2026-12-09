import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import { classifyChangedPaths, isDatabaseRelated, isDocumentationOnly } from './ci-change-impact.mjs';

test('documentation-only changes retain lightweight CI', () => {
    assert.deepEqual(classifyChangedPaths(['docs/ci.md', 'studio/moltbook/opportunities.md']), {
        fullQuality: false,
        dbRelated: false,
    });
    assert.equal(isDocumentationOnly('shared/db/README.md'), true);
});

test('footer and onboarding content receive full quality but not PostgreSQL', () => {
    assert.deepEqual(classifyChangedPaths(['frontend/web/content/home.content.ts']), {
        fullQuality: true,
        dbRelated: false,
    });
    assert.equal(isDatabaseRelated('frontend/web/app/page.tsx'), false);
});

test('DB, backend, MCP, API, registration and curator changes preserve DB coverage', () => {
    for (const path of [
        'shared/db/src/tables/signal.table.ts',
        'shared/db/scripts/migrateSources.sql',
        'shared/contracts/review.ts',
        'shared/api/index.ts',
        'shared/api-hooks/index.ts',
        'scripts/ci/ci-change-impact.mjs',
        'backend/server/routes/webRegistration.ts',
        'backend/server/services/auth/login.ts',
        'frontend/web/mcp/agentAuth.ts',
        'frontend/web/app/api/registration/[...action]/route.ts',
        'frontend/web/app/register/RegistrationForm.tsx',
        'frontend/web/app/account/page.tsx',
        'tools/db-curator/scripts/grants.sql',
        'scripts/ci/test-finalization-populated-upgrade.sh',
        '.github/workflows/ci.yml',
    ]) {
        assert.deepEqual(classifyChangedPaths([path]), { fullQuality: true, dbRelated: true }, path);
    }
});

test('unknown changed files are full quality, but a no-diff metadata edit is lightweight', () => {
    assert.deepEqual(classifyChangedPaths(['experimental/unknown-file.js']), {
        fullQuality: true,
        dbRelated: false,
    });
    assert.deepEqual(classifyChangedPaths([]), { fullQuality: false, dbRelated: false });
});

test('deletions and both sides of renames remain impact-relevant', () => {
    assert.deepEqual(classifyChangedPaths(['backend/server/obsolete.ts', 'frontend/web/content/new.ts']), {
        fullQuality: true,
        dbRelated: true,
    });
});

test('CLI consumes NUL paths and emits machine-readable GitHub job outputs', () => {
    const file = fileURLToPath(new URL('./ci-change-impact.mjs', import.meta.url));
    const result = spawnSync(process.execPath, [file], {
        input: Buffer.from('docs/ci.md\0frontend/web/content/home.content.ts\0', 'utf8'),
        encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, 'full_quality=true\ndb_related=false\n');
});
