import { eq, sql, type SQL } from 'drizzle-orm';
import { Signals_Table, ThresholdPolicies_Table, ThresholdRules_Table } from '@iron-bro/db/restricted';
import { SetThresholds_Validation_Schema, type ThresholdRule } from '@iron-bro/contracts/mcp';
import type { db } from '../../lib/postgres.js';
import { toThresholdRule } from './threshold.service.js';

/**
 * Effective, owner-scoped Premium policy. Call ONLY after verifying the active
 * entitlement in the same transaction, and never on Free deliveries.
 */
export type EffectiveThresholds = {
    applied: boolean;
    revision: number;
    rules: ThresholdRule[];
};

const policyLockKey = (userId: string) => `threshold:${userId}`;

/**
 * Shared transaction lock prevents a first policy INSERT as well as a rule
 * replacement from racing with a selection (FOR SHARE alone cannot lock a
 * nonexistent policy row). The writer acquires the exclusive matching lock.
 * No key is acquired until after the issuance idempotency receipt lookup.
 */
export async function readPremiumThresholds(executor: typeof db, userId: string): Promise<EffectiveThresholds> {
    await executor.execute(sql`SELECT pg_advisory_xact_lock_shared(hashtextextended(${policyLockKey(userId)}, 0))`);
    const [policy] = await executor
        .select({ revision: ThresholdPolicies_Table.revision })
        .from(ThresholdPolicies_Table)
        .where(eq(ThresholdPolicies_Table.userId, userId))
        .limit(1)
        .for('share');
    if (!policy) return { applied: false, revision: 0, rules: [] };

    const rows = await executor
        .select()
        .from(ThresholdRules_Table)
        .where(eq(ThresholdRules_Table.policyUserId, userId))
        .orderBy(ThresholdRules_Table.position);
    const rules = rows.map((row) => toThresholdRule(row));
    // This validates both the canonical discriminated schema and the allowed
    // statistic parameter/value/unit combinations, not just row shape.
    SetThresholds_Validation_Schema.parse({ expectedRevision: policy.revision, rules });
    return { applied: rules.length > 0, revision: policy.revision, rules };
}

/** No caller-supplied identifiers or SQL snippets are ever interpolated as SQL text. */
function compare(left: SQL, operator: ThresholdRule['operator'], right: SQL): SQL {
    switch (operator) {
        case 'lt':
            return sql`${left} < ${right}`;
        case 'lte':
            return sql`${left} <= ${right}`;
        case 'eq':
            return sql`${left} = ${right}`;
        case 'neq':
            return sql`${left} <> ${right}`;
        case 'gte':
            return sql`${left} >= ${right}`;
        case 'gt':
            return sql`${left} > ${right}`;
    }
}

/**
 * Correlated scalar aggregates use the (signal_id, parameter, value) primary
 * key. Explicit NUMERIC casts prevent BIGINT multiplication overflow.
 * Missing buckets are zero. A zero denominator compares as 0 percent.
 */
export function buildThresholdPredicates(rules: readonly ThresholdRule[]): SQL[] {
    return rules.map((rule): SQL => {
        const bound = sql`${rule.threshold}::numeric`;
        if (rule.kind === 'score') {
            const column =
                rule.metric === 'weight'
                    ? Signals_Table.weight
                    : rule.metric === 'rating'
                      ? Signals_Table.rating
                      : rule.metric === 'concordance'
                        ? Signals_Table.concordance
                        : Signals_Table.performanceScore;
            // NULL Concordance (fewer than 20 paired verdicts) never passes
            // ANY comparison, including != / <. Unknown is not 0% consensus.
            return compare(sql`${column}::numeric`, rule.operator, bound);
        }

        const numerator = sql`COALESCE((
            SELECT SUM(stat.count::numeric)
            FROM signal_statistics AS stat
            WHERE stat.signal_id = ${Signals_Table.id}
              AND stat.parameter = ${rule.parameter}
              AND stat.value = ${rule.value}
        ), 0::numeric)`;
        if (rule.unit === 'count') return compare(numerator, rule.operator, bound);

        const denominator = sql`COALESCE((
            SELECT SUM(stat.count::numeric)
            FROM signal_statistics AS stat
            WHERE stat.signal_id = ${Signals_Table.id}
              AND stat.parameter = ${rule.parameter}
              AND stat.value <> 'withheld'
              AND (${rule.parameter} <> 'signalFeedback' OR stat.value <> 'not-evaluated')
        ), 0::numeric)`;
        // 100*numerator / denominator compared without rounding; GREATEST
        // maps zero denominator to the mathematically specified 0 percent.
        return compare(
            sql`100::numeric * ${numerator}`,
            rule.operator,
            sql`${bound} * GREATEST(${denominator}, 1::numeric)`,
        );
    });
}
