import type { SortDirection } from '@db-types/safe';

export const sortDirections_Backend = ['ASC', 'DESC'] as const satisfies readonly SortDirection[];
