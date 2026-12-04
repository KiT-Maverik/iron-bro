import assert from 'node:assert/strict';
import test from 'node:test';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Signals_Table } from '@iron-bro/db/restricted';
import { supportingPublicationsProjection } from './supportingPublications.projection.js';

test('publication aggregation correlates to the outer signal ID', () => {
    const db = drizzle({ connection: 'postgresql://unused:unused@localhost/unused' });
    const query = db.select({ publications: supportingPublicationsProjection }).from(Signals_Table);
    assert.match(query.toSQL().sql, /WHERE sp\.signal_id = "signals"\."id"/);
});
