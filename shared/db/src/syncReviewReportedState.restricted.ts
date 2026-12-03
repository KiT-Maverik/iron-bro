import { sql, type SQL } from 'drizzle-orm';

import { technologyFacetKeys } from './constants/signal.constraints.js';

/** Can be called with either a Drizzle database or its transaction executor. */
type SqlExecutor = {
    execute(query: SQL): Promise<unknown>;
};

/**
 * Recompute the materialized completion flag after a partial report.
 *
 * Call inside the same transaction as project_context/review_checks updates,
 * after first locking the request row to serialize concurrent report updates.
 * This does not independently validate OAuth ownership or submitted signal IDs.
 *
 * A request is fully reported iff it has issued checks, every issued check has
 * an answer (including skipped/withheld), and all six project context facets
 * are present (including values of 'withheld'), and company is disclosed
 * or explicitly 'withheld'.
 */
const projectContextKeysSql = sql.join(
    technologyFacetKeys.map((key) => sql`${key}`),
    sql`, `,
);

export const syncReviewReportedState = (executor: SqlExecutor, requestId: string) =>
    executor.execute(sql`
        WITH completion AS (
            SELECT
                sessions.id,
                (
                    EXISTS (
                        SELECT 1 FROM review_checks AS checks
                        WHERE checks.signal_delivery_id = sessions.id
                    )
                    AND NOT EXISTS (
                        SELECT 1 FROM review_checks AS checks
                        WHERE checks.signal_delivery_id = sessions.id
                          AND checks.check_status = 'served'
                    )
                    AND sessions.project_context ?& ARRAY[${projectContextKeysSql}]::text[]
                    AND sessions.company IS NOT NULL
                ) AS complete
            FROM signal_deliveries AS sessions
            WHERE sessions.id = ${requestId}::uuid
            FOR UPDATE
        )
        UPDATE signal_deliveries AS sessions
        SET
            is_reported = completion.complete,
            reported_at = CASE
                WHEN completion.complete THEN COALESCE(sessions.reported_at, NOW())
                ELSE NULL
            END
        FROM completion
        WHERE sessions.id = completion.id
        RETURNING sessions.id, sessions.is_reported, sessions.reported_at
    `);
