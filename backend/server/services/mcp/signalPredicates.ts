import { eq, sql, type SQL } from 'drizzle-orm';
import { Signals_Table, SignalSetMembers_Table, PrivateSignalSetMembers_Table } from '@iron-bro/db/restricted';
import { technologyFacetKeys } from '@iron-bro/db/safe';
import type { McpSignalQuery } from '@iron-bro/contracts/mcp';

/** DB filters are parameterized. Category and set membership can be intersected. */
export const buildSignalPredicates = (input: McpSignalQuery, privateSetId: string | null = null): SQL[] => {
    const result: SQL[] = [];
    // Parameterize each element as SQL text[], rather than passing a JS array
    // as one scalar parameter (which PostgreSQL rejects as malformed array literal).
    const textArray = (items: readonly string[]) =>
        sql`ARRAY[${sql.join(
            items.map((value) => sql`${value}`),
            sql`, `,
        )}]::text[]`;
    if (input.signalId) result.push(eq(Signals_Table.id, input.signalId));
    if (input.category) result.push(eq(Signals_Table.category, input.category));
    if (input.area) result.push(sql`${input.area} = ANY(${Signals_Table.areas})`);
    if (input.setId) {
        if (privateSetId) {
            result.push(sql`${Signals_Table.id} IN (
                SELECT ${PrivateSignalSetMembers_Table.signalId} FROM ${PrivateSignalSetMembers_Table}
                WHERE ${PrivateSignalSetMembers_Table.setId} = ${privateSetId}::uuid
            )`);
        } else {
            result.push(sql`${Signals_Table.id} IN (
                SELECT ${SignalSetMembers_Table.signalId} FROM ${SignalSetMembers_Table}
                WHERE ${SignalSetMembers_Table.setId} = ${input.setId}::uuid
            )`);
        }
    }
    if (input.architectureStyles?.length) {
        result.push(sql`(${Signals_Table.architectureStyles} && ${textArray(input.architectureStyles)}
      OR 'agnostic' = ANY(${Signals_Table.architectureStyles}))`);
    }
    const facets = input.projectContext;
    if (facets) {
        for (const key of technologyFacetKeys) {
            const values = facets[key];
            if (values === undefined || values === 'withheld' || values.length === 0) continue;
            const column = Signals_Table[key];
            const match = sql`${column} && ${textArray(values)}`;
            result.push(
                key === 'languages' || key === 'frameworks' ? sql`(${match} OR 'agnostic' = ANY(${column}))` : match,
            );
        }
    }
    return result;
};
