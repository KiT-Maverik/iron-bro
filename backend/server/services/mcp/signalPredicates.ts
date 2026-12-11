import { eq, inArray, sql, type SQL } from 'drizzle-orm';
import { Signals_Table, SignalSetMembers_Table } from '@iron-bro/db/restricted';
import { technologyFacetKeys } from '@iron-bro/db/safe';
import type { McpSignalQuery } from '@iron-bro/contracts/mcp';

/** DB filters are parameterized. Category and set membership can be intersected. */
export const buildSignalPredicates = (
    input: McpSignalQuery,
    _privateSetIds: readonly string[] | string | null = [],
): SQL[] => {
    const result: SQL[] = [];
    // Parameterize each element as SQL text[], rather than passing a JS array
    // as one scalar parameter (which PostgreSQL rejects as malformed array literal).
    const textArray = (items: readonly string[]) =>
        sql`ARRAY[${sql.join(
            items.map((value) => sql`${value}`),
            sql`, `,
        )}]::text[]`;
    if (input.signalId) result.push(eq(Signals_Table.id, input.signalId));
    const categories = input.categories?.length ? input.categories : input.category ? [input.category] : [];
    const areas = input.areas?.length ? input.areas : input.area ? [input.area] : [];
    if (categories.length) result.push(inArray(Signals_Table.category, categories));
    if (areas.length)
        result.push(
            sql`${Signals_Table.areas} && ARRAY[${sql.join(
                areas.map((area) => sql`${area}::signal_area`),
                sql`, `,
            )}]::signal_area[]`,
        );
    const selectedSetIds = [...new Set(input.setIds?.length ? input.setIds : input.setId ? [input.setId] : [])];
    if (selectedSetIds.length) {
        // Authorization is performed by resolveSelectedSignalSets in the caller's
        // transaction. Membership is now stored in one table for both visibilities.
        result.push(sql`${Signals_Table.id} IN (
            SELECT ${SignalSetMembers_Table.signalId} FROM ${SignalSetMembers_Table}
            WHERE ${inArray(SignalSetMembers_Table.setId, selectedSetIds)}
        )`);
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
