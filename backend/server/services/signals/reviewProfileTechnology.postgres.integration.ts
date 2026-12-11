import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { Signals_Table } from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { listReviewProfileTechnologyOptions } from '../mcp/reviewProfile.service.js';

if (!process.env.DATABASE_URL) throw new Error('Technology suggestion integration requires a disposable DATABASE_URL');
after(closeDatabaseConnection);

test('technology autocomplete queries text[] fields, deduplicates and orders suggestions', async () => {
    const [signal] = await db.insert(Signals_Table).values({
        slug: 'autocomplete-' + randomUUID(),
        name: 'Autocomplete test signal',
        summary: 'Test suggestion source and matching',
        source: 'human',
        category: 'CDQ',
        areas: ['frontend'],
        languages: ['agnostic'],
        frameworks: ['pre-react', 'React', 'react', 'React Native', 'Angular'],
        problem: 'Autocomplete suggestions can be inconsistent',
        consequences: 'Duplicate technologies',
        detection: 'Search the facet directory',
        recommendations: 'Return deduplicated suggestions',
        exceptions: 'None',
    }).returning({ id: Signals_Table.id });
    assert.ok(signal);
    try {
        const { options } = await listReviewProfileTechnologyOptions('frameworks', 'rea');
        assert.equal(options.filter((name) => name.toLowerCase() === 'react').length, 1);
        const react = options.findIndex((name) => name.toLowerCase() === 'react');
        const embedded = options.findIndex((name) => name.toLowerCase() === 'pre-react');
        assert.ok(react >= 0 && embedded >= 0 && react < embedded, 'prefix suggestions precede interior matches');
        assert.ok(options.some((name) => name.toLowerCase() === 'react native'));
        assert.deepEqual((await listReviewProfileTechnologyOptions('languages', 'agn')).options, []);
        assert.ok((await listReviewProfileTechnologyOptions('frameworks', 'ang')).options.some(
            (name) => name.toLowerCase() === 'angular'));
        assert.ok(options.length <= 20);
    } finally {
        await db.delete(Signals_Table).where(eq(Signals_Table.id, signal.id));
    }
});
