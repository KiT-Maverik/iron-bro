import type {
    Paginator_QueryParams_Parsed,
    PaginatorLimit_Options,
    PaginatorLimit_Options_Parsed,
} from '@db-types/safe';
import { parsePaginatorLimit } from '@utils/safe';

const strings = ['12', '24', '48', '72', '96'] as const satisfies readonly PaginatorLimit_Options[];

const numbers = Object.freeze(strings.map(parsePaginatorLimit)) satisfies readonly PaginatorLimit_Options_Parsed[];

export const paginatorOptions = {
    defaults: {
        limit: 12,
        offset: 0,
    },
    max: '96',
    min: '12',
    limit: {
        numbers,
        strings,
    },
} as const satisfies {
    defaults: Paginator_QueryParams_Parsed;
    min: PaginatorLimit_Options;
    max: PaginatorLimit_Options;
    limit: {
        numbers: readonly PaginatorLimit_Options_Parsed[];
        strings: readonly PaginatorLimit_Options[];
    };
};
