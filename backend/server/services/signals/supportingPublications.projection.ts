import { sql } from 'drizzle-orm';
import { Signals_Table } from '@iron-bro/db/restricted';
import type { Publication_Select } from '@iron-bro/db/safe';
export type PublicPublication = Pick<
    Publication_Select,
    'id' | 'type' | 'title' | 'url' | 'year' | 'publisher' | 'authors'
>;
/** Correlated source aggregation avoids duplicate rows and N+1 reads in MCP delivery. */
export const supportingPublicationsProjection = sql<PublicPublication[]>`COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
        'id', p.id, 'type', p.type, 'title', p.title, 'url', p.url,
        'year', p.year, 'publisher', p.publisher, 'authors', p.authors
    ) ORDER BY p.slug)
    FROM signal_publications sp
    JOIN publications p ON p.id = sp.publication_id
    WHERE sp.signal_id = ${Signals_Table.id}
), '[]'::jsonb)`;
