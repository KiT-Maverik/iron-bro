import { and, eq, sql } from 'drizzle-orm';
import { ThresholdPolicies_Table, ThresholdRules_Table } from '@iron-bro/db/restricted';
import type { ThresholdRule_Select } from '@iron-bro/db/safe';
import {
    SetThresholds_Validation_Schema,
    GetThresholds_Output_Schema,
    SetThresholds_Output_Schema,
} from '@iron-bro/contracts/mcp';
import type {
    GetThresholds_Input,
    GetThresholds_Output,
    SetThresholds_Input,
    SetThresholds_Output,
    ThresholdRule,
} from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { requireContributionCapability } from '../contribution/contribution.service.js';

export const toThresholdRule = (row: ThresholdRule_Select): ThresholdRule =>
    row.kind === 'score'
        ? {
              kind: 'score',
              metric: row.metric as 'weight' | 'rating' | 'performanceScore' | 'consensusScore',
              operator: row.operator,
              threshold: row.threshold,
          }
        : {
              kind: 'statistic',
              parameter: row.parameter as Extract<ThresholdRule, { kind: 'statistic' }>['parameter'],
              value: row.value!,
              unit: row.unit as 'count' | 'percent',
              operator: row.operator,
              threshold: row.threshold,
          };

export async function getThresholds(_input: GetThresholds_Input, userId: string): Promise<GetThresholds_Output> {
    // Lock the policy row while reading rules to avoid a mixed revision/rules snapshot.
    // Owner read-after-downgrade is allowed, like Review Profiles.
    return db.transaction(async (tx) => {
        await tx.execute(sql`SELECT pg_advisory_xact_lock_shared(hashtextextended(${`threshold:${userId}`}, 0))`);
        const [policy] = await tx
            .select({ revision: ThresholdPolicies_Table.revision })
            .from(ThresholdPolicies_Table)
            .where(eq(ThresholdPolicies_Table.userId, userId))
            .limit(1)
            .for('share');
        if (!policy) return { revision: 0, rules: [] };
        const rules = await tx
            .select()
            .from(ThresholdRules_Table)
            .where(eq(ThresholdRules_Table.policyUserId, userId))
            .orderBy(ThresholdRules_Table.position);
        return GetThresholds_Output_Schema.parse({ revision: policy.revision, rules: rules.map(toThresholdRule) });
    });
}

export async function setThresholds(raw: SetThresholds_Input, userId: string): Promise<SetThresholds_Output> {
    const input = SetThresholds_Validation_Schema.parse(raw);
    return db.transaction(async (tx) => {
        await requireContributionCapability(tx, userId, 'thresholds:write');
        // Serialize policy replacement (including initial revision 0), after owner-scoped contribution admission.
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`threshold:${userId}`}, 0))`);
        // Insert-on-conflict and CAS UPDATE serialize first writes and later replacements.
        await tx.insert(ThresholdPolicies_Table).values({ userId }).onConflictDoNothing();
        const [updated] = await tx
            .update(ThresholdPolicies_Table)
            .set({ revision: sql.raw('revision + 1'), updatedAt: sql.raw('now()') })
            .where(
                and(
                    eq(ThresholdPolicies_Table.userId, userId),
                    eq(ThresholdPolicies_Table.revision, input.expectedRevision),
                ),
            )
            .returning({ revision: ThresholdPolicies_Table.revision });
        if (!updated)
            throw new McpHttpError(
                409,
                'STALE_THRESHOLD_REVISION',
                'Threshold policy changed; re-read get_thresholds and request approval before replacing',
            );
        await tx.delete(ThresholdRules_Table).where(eq(ThresholdRules_Table.policyUserId, userId));
        if (input.rules.length)
            await tx.insert(ThresholdRules_Table).values(
                input.rules.map((rule, position) => ({
                    policyUserId: userId,
                    position,
                    kind: rule.kind,
                    parameter: rule.kind === 'statistic' ? rule.parameter : null,
                    value: rule.kind === 'statistic' ? rule.value : null,
                    unit: rule.kind === 'statistic' ? rule.unit : null,
                    metric: rule.kind === 'score' ? rule.metric : null,
                    operator: rule.operator,
                    threshold: rule.threshold,
                })),
            );
        return SetThresholds_Output_Schema.parse({ revision: updated.revision, rules: input.rules });
    });
}
