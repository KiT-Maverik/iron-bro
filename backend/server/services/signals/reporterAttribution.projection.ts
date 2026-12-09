import { sql } from 'drizzle-orm';
import { Signals_Table } from '@iron-bro/db/restricted';

/** No legacy legal names or LinkedIn identifiers may escape catalog projections. */
export const consentAwareSignalReporter = sql<null>`NULL`;

/** Per-signal opt-in agent credit. Internal principal is never returned to clients. */
export const consentedSignalReporterPersona = sql<{
    displayName: string;
    identityType: 'iron-bro';
} | null>`(
    SELECT jsonb_build_object('displayName', ib.display_name, 'identityType', 'iron-bro')
    FROM ironbros AS ib
    WHERE ib.user_id = ${Signals_Table.reporterUserId}
)`;
