import { sql } from 'drizzle-orm';
import type { Source_Select } from '@iron-bro/db/safe';

export type PublicPublication = Pick<Source_Select, 'id' | 'type' | 'title' | 'url'>;

/** The canonical source list is correlated to each published signal. */
export const supportingPublicationsProjection = sql<PublicPublication[]>`COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
        'id', s.id, 'type', s.type, 'title', s.title, 'url', s.url
    ) ORDER BY s.title, s.id)
    FROM signal_sources ss
    JOIN sources s ON s.id = ss.source_id
    WHERE ss.signal_id = "signals"."id"
), '[]'::jsonb)`;
