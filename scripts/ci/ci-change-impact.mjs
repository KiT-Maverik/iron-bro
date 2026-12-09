import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// This predicate is intentionally conservative. Unknown source files get
// full validation; only clearly documentary paths can avoid heavy tests.
export function isDocumentationOnly(path) {
    if (path.startsWith('docs/') || path.startsWith('studio/') || path.startsWith('To-Dos/')) {
        return /\.mdx?$/.test(path);
    }
    return (
        /^(?:README|PROJECT-NOTES|CONTRIBUTING|CHANGELOG)\.md$/.test(path) ||
        /^\.github\/(?:ISSUE_TEMPLATE|PULL_REQUEST_TEMPLATE)\/.*\.md$/.test(path) ||
        /\/README\.md$/.test(path)
    );
}

// DB coverage includes generated schema, SQL migrations, server contracts,
// MCP transport and authenticated registration paths, not ordinary UI content.
export function isDatabaseRelated(path) {
    if (isDocumentationOnly(path)) return false;
    return (
        path.startsWith('shared/db/') ||
        path.startsWith('shared/contracts/') ||
        path.startsWith('shared/api/') ||
        path.startsWith('shared/api-hooks/') ||
        path.startsWith('backend/server/') ||
        path.startsWith('tools/db-curator/') ||
        path.startsWith('frontend/web/mcp/') ||
        path.startsWith('frontend/web/app/api/') ||
        path.startsWith('frontend/web/app/register/') ||
        path.startsWith('frontend/web/app/account/') ||
        path.startsWith('frontend/web/app/reviews/') ||
        /^scripts\/ci\/(?:test-.*-upgrade\.sh|mcp-transport\.postgres\.integration\.ts)$/.test(path) ||
        path === 'scripts/ci/ci-change-impact.mjs' ||
        path === 'scripts/ci/ci-change-impact.test.mjs' ||
        path === '.github/workflows/ci.yml' ||
        path === '.github/workflows/signal-db-integration.yml' ||
        path === 'package.json' ||
        path === 'package-lock.json'
    );
}

export function classifyChangedPaths(paths) {
    const filtered = paths.filter(Boolean);
    return {
        fullQuality: filtered.some((path) => !isDocumentationOnly(path)),
        dbRelated: filtered.some(isDatabaseRelated),
    };
}

// Consume NUL-separated git diff paths; filenames can contain newlines.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
    const paths = readFileSync(0, 'utf8').split('\0').filter(Boolean);
    const result = classifyChangedPaths(paths);
    process.stdout.write(
        `full_quality=${result.fullQuality}\ndb_related=${result.dbRelated}\n`,
    );
}
