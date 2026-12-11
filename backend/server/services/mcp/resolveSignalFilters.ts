import { technologyFacetKeys, defaultReviewBatchSize } from '@iron-bro/db/safe';
import { McpSignalQuery_Schema, type McpSignalQuery } from '@iron-bro/contracts/mcp';
import { McpHttpError } from './mcp.errors.js';

/**
 * Sparse, already-authorized persisted Review Profile defaults. Neither this
 * function nor signal delivery may write back to this object.
 */
export type ReviewProfileFilters = Omit<McpSignalQuery, 'cursor' | 'reviewProfileId'>;

const uniqueSorted = <T extends string>(items: readonly T[]): T[] => [...new Set(items)].sort();

/** Profile + inline arrays are symmetric difference, NOT union or replacement. */
export function xorFilterValues(profile: readonly string[], inline: readonly string[]): string[] {
    const defaults = new Set(profile);
    const overrides = new Set(inline);
    return [...new Set([...defaults, ...overrides])]
        .filter((value) => defaults.has(value) !== overrides.has(value))
        .sort();
}

function resolveFacet(
    profile: string[] | 'withheld' | undefined,
    inline: string[] | 'withheld' | undefined,
): string[] | 'withheld' | undefined {
    if (inline === 'withheld') return inline;
    if (Array.isArray(inline)) return Array.isArray(profile) ? xorFilterValues(profile, inline) : uniqueSorted(inline);
    return Array.isArray(profile) ? uniqueSorted(profile) : profile;
}

/** A request must never combine explicit agnostic applicability with specifics. */
function rejectConflictingAgnostic(filters: McpSignalQuery): void {
    const groups = [filters.architectureStyles, ...technologyFacetKeys.map((key) => filters.projectContext?.[key])];
    for (const group of groups) {
        if (Array.isArray(group) && group.includes('agnostic') && group.length > 1) {
            throw new McpHttpError(
                400,
                'INVALID_FILTERS',
                'agnostic cannot be combined with specific technology values',
            );
        }
    }
}

export type ResolvedSignalFilters = {
    /** Validated, effective query; only this object may reach SQL and cursors. */
    effective: McpSignalQuery;
    /** Never include the expanded filters in the result otherwise. */
    includeEffectiveFilters: boolean;
};

/**
 * Resolve BEFORE applying defaults, querying the DB or checking the cursor.
 * The caller must first authorize and load the owner-scoped Review Profile.
 * Array field absence inherits; an explicit [] does not toggle any values.
 */
export function resolveSignalFilters(
    raw: McpSignalQuery,
    profile?: Readonly<ReviewProfileFilters>,
): ResolvedSignalFilters {
    const context: Record<string, string[] | 'withheld'> = {};
    for (const key of technologyFacetKeys) {
        const value = resolveFacet(profile?.projectContext?.[key], raw.projectContext?.[key]);
        if (value !== undefined && (value === 'withheld' || value.length > 0)) context[key] = value;
    }
    const architectureStyles =
        raw.architectureStyles === undefined
            ? profile?.architectureStyles === undefined
                ? undefined
                : uniqueSorted(profile.architectureStyles)
            : xorFilterValues(profile?.architectureStyles ?? [], raw.architectureStyles);

    // Scalars remain accepted for existing agents; an array and its legacy alias
    // must never be supplied together in the same request.
    if (
        (raw.categories !== undefined && raw.category !== undefined) ||
        (raw.areas !== undefined && raw.area !== undefined) ||
        (raw.setIds !== undefined && raw.setId !== undefined)
    ) throw new McpHttpError(400, 'INVALID_FILTERS', 'Use either the plural filter or its scalar alias');

    const categories = raw.categories ?? (raw.category === undefined ? profile?.categories : undefined);
    const areas = raw.areas ?? (raw.area === undefined ? profile?.areas : undefined);
    const setIds = raw.setIds ?? (raw.setId === undefined ? profile?.setIds : undefined);
    const category = raw.categories === undefined ? raw.category ?? (categories ? undefined : profile?.category) : undefined;
    const area = raw.areas === undefined ? raw.area ?? (areas ? undefined : profile?.area) : undefined;
    const setId = raw.setIds === undefined ? raw.setId ?? (setIds ? undefined : profile?.setId) : undefined;

    const candidate = {
        ...(raw.signalId !== undefined ? { signalId: raw.signalId } : {}),
        ...(categories?.length ? { categories: uniqueSorted(categories) } : {}),
        ...(areas?.length ? { areas: uniqueSorted(areas) } : {}),
        ...(setIds?.length ? { setIds: uniqueSorted(setIds) } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(area !== undefined ? { area } : {}),
        ...(setId !== undefined ? { setId } : {}),
        ...(architectureStyles?.length ? { architectureStyles } : {}),
        ...(Object.keys(context).length ? { projectContext: context } : {}),
        size: raw.size ?? profile?.size ?? defaultReviewBatchSize,
        ...(raw.cursor !== undefined ? { cursor: raw.cursor } : {}),
    };
    const parsed = McpSignalQuery_Schema.safeParse(candidate);
    if (!parsed.success) {
        throw new McpHttpError(400, 'INVALID_FILTERS', 'Resolved Review Profile filters are invalid');
    }
    rejectConflictingAgnostic(parsed.data);
    return {
        effective: parsed.data,
        includeEffectiveFilters: raw.reviewProfileId !== undefined && Object.hasOwn(raw, 'projectContext'),
    };
}
