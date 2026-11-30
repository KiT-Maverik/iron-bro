import type { PaginatorLimit_Options, PaginatorLimit_Options_Parsed } from '@db-types/safe';

export const parsePaginatorLimit = (value: PaginatorLimit_Options): PaginatorLimit_Options_Parsed =>
    Number(value) as PaginatorLimit_Options_Parsed;
