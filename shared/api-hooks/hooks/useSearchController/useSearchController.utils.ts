export const SearchDefaultFilterModel = { items: [] };
export const SearchDefaultPaginationModel = { page: 0, pageSize: 10 };
export const SearchDefaultSortModel = [] as const;

export const toApiSortDirection = (sort?: any) => (sort === 'asc' ? 'ASC' : sort === 'desc' ? 'DESC' : undefined);
export const toGridSortDirection = (sortDirection?: string) =>
    sortDirection === 'ASC' ? 'asc' : sortDirection === 'DESC' ? 'desc' : undefined;

export const toSearchStorage = (filterModel: any, paginationModel: any, sortModel: any) => ({
    items: filterModel.items,
    pageNumber: paginationModel.page + 1,
    pageSize: paginationModel.pageSize,
    sortBy: sortModel[0]?.field,
    sortDirection: toApiSortDirection(sortModel[0]?.sort),
});

// todo: obsolete file. delete after migration to new search controller
