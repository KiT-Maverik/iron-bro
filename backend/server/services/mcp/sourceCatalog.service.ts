import { and, eq, isNull, sql } from 'drizzle-orm';
import { Sources_Table } from '@iron-bro/db/restricted';
import { SourceInput_Schema, type SourceInput } from '@iron-bro/db/safe';
import type { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** One canonical source per kind/URL. Old metadata and independent slugs are not persisted. */
export async function findOrCreateSource(tx: Tx, raw: SourceInput): Promise<string> {
    const input = SourceInput_Schema.parse(raw);
    const url = input.url ? new URL(input.url).href : null;
    // Source-link triggers and the Curator acquire the scoring lock before touching
    // Source rows. Follow the same order to avoid row/advisory lock inversion.
    // This transaction-wide lock also serializes conflicting source creations.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(47653, 1)`);
    const predicate = and(
        eq(Sources_Table.type, input.type),
        url ? eq(Sources_Table.url, url) : and(isNull(Sources_Table.url), eq(Sources_Table.title, input.title)),
    );
    const [existing] = await tx.select().from(Sources_Table).where(predicate).for('update').limit(1);
    if (existing) {
        if (existing.title !== input.title) {
            throw new McpHttpError(409, 'PUBLICATION_CONFLICT', 'Source URL already has an incompatible title');
        }
        return existing.id;
    }
    const [created] = await tx
        .insert(Sources_Table)
        .values({ type: input.type, title: input.title, url })
        .onConflictDoNothing()
        .returning({ id: Sources_Table.id });
    if (created) return created.id;
    const [collision] = await tx.select().from(Sources_Table).where(predicate).limit(1);
    if (collision?.title === input.title) return collision.id;
    throw new McpHttpError(409, 'PUBLICATION_CONFLICT', 'Source identity collision requires editorial resolution');
}
