import type { GridPaginationModel, GridSortModel } from '@mui/x-data-grid';

import type { LiteralStringTuple } from '@art/db/safe/types';

export type SearchParams = {
    localStorageKey?: string;
    sortableFields?: LiteralStringTuple;
};

export type SearchStorage = {
    paginator: GridPaginationModel;
    sorting: GridSortModel;
};
