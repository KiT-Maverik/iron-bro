/**
 * ARCHIVED ART EXAMPLE — NOT ACTIVE, EXPORTED, TYPECHECKED OR EXECUTABLE.
 * Source: shared/api-hooks/hooks/useSearchController/useSearchController.hook.ts
 * Distinct reusable idea: Persisted filter/sort/page state with Zod validation of data loaded from browser storage.
 *
 * Art endpoint clients, auth state, and request contracts no longer exist.
 * Do not copy the old imports or auth assumptions. Adapt only the pattern
 * to Iron Bro schemas, access policies, and stable TanStack Query keys.
 * Lines below are commented verbatim for reference.
 */
// import { useEffect, useMemo, useState } from 'react';
// import { z } from 'zod';
// 
// import {
//     paginator_ClientView_Schema,
//     createSortingQueryParams_Schema,
//     createFiltering_QueryParams_Schema,
// } from '@iron-bro/contracts';
// import type { FilteringFieldsConfig } from '@iron-bro/contracts';
// import type { OrderBy_Clause, LiteralStringTuple } from '@iron-bro/db/safe/types';
// 
// import type { SearchController_LocalStorageKey } from '@types';
// 
// import {
//     SearchDefaultFilterModel,
//     SearchDefaultPaginationModel,
//     SearchDefaultSortModel,
//     toApiSortDirection,
//     toGridSortDirection,
//     toSearchStorage,
// } from './useSearchController.utils';
// 
// 
// const SearchStorage_Items_Schema = z.array(
//     z.object({
//         fieldName: z.string(),
//         operator: z.string(),
//         value: z.string(),
//     }),
// );
// 
// type Filter_Request = z.infer<typeof SearchStorage_Items_Schema>;
// 
// type SearchFilterModel = {
//     items: Filter_Request;
// };
// 
// type SearchPaginationModel = {
//     page: number;
//     pageSize: number;
// };
// 
// type SearchSortItem = {
//     field: string;
//     sort: 'asc' | 'desc';
// };
// 
// type SearchSortModel = ReadonlyArray<SearchSortItem>;
// 
// const createSearchStorageSchema = <
//     const TSortableFields extends LiteralStringTuple,
//     const TFilterableFields extends FilteringFieldsConfig,
// >(sortableFields: TSortableFields, filterableFields: TFilterableFields) =>
//     z
//         .object({
//             items: SearchStorage_Items_Schema,
//         })
//         .and(paginator_ClientView_Schema)
//         .and(createSortingQueryParams_Schema(sortableFields))
//         .and(createFiltering_QueryParams_Schema(filterableFields));
// type TypedPagination<TSortBy extends string> = {
//     pageNumber: number;
//     pageSize: number;
// } & OrderBy_Clause<TSortBy>;
// 
// const toApiFilters = (input: { items: unknown[] }): Filter_Request => input.items as Filter_Request;
// 
// type SearchControllerParams<TSortBy extends string = string> = {
//     localStorageKey: SearchController_LocalStorageKey | undefined;
//     sortableFields: readonly [TSortBy, ...TSortBy[]];
//     filterableFields: FilteringFieldsConfig;
// };
// 
// export function useSearchController<
//     TRequest extends Filter_Request = Filter_Request,
//     TSortBy extends string = string,
// >({
//     localStorageKey,
//     sortableFields,
//     filterableFields,
// }: SearchControllerParams<TSortBy>) {
//     const searchStorageSchema = useMemo(
//         () => createSearchStorageSchema(sortableFields, filterableFields),
//         [filterableFields, sortableFields],
//     );
//     type SearchStorage = z.infer<typeof searchStorageSchema>;
// 
//     const searchStorage = useMemo<SearchStorage | null>(() => {
//         if (!localStorageKey || typeof window === 'undefined') {
//             return null;
//         }
// 
//         const rawValue = window.localStorage.getItem(localStorageKey);
// 
//         if (!rawValue) {
//             return null;
//         }
// 
//         try {
//             const parsedValue = JSON.parse(rawValue);
//             const validatedValue = searchStorageSchema.safeParse(parsedValue);
// 
//             if (!validatedValue.success) {
//                 return null;
//             }
// 
//             return validatedValue.data;
//         } catch {
//             return null;
//         }
//     }, [localStorageKey, searchStorageSchema]);
// 
//     const [filterModel, setFilterModel] = useState<SearchFilterModel>(() => {
//         if (!searchStorage) {
//             return SearchDefaultFilterModel;
//         }
// 
//         return {
//             items: searchStorage.items,
//         };
//     });
//     const [paginationModel, setPaginationModel] = useState<SearchPaginationModel>(() => {
//         if (!searchStorage) {
//             return SearchDefaultPaginationModel;
//         }
// 
//         const pageNumber = searchStorage.page ?? 1;
// 
//         return {
//             page: pageNumber - 1,
//             pageSize: searchStorage.pageSize ?? SearchDefaultPaginationModel.pageSize,
//         };
//     });
//     const [sortModel, setSortModel] = useState<SearchSortModel>(() => {
//         if (!searchStorage) {
//             return SearchDefaultSortModel;
//         }
// 
//         const gridSortDirection = toGridSortDirection(searchStorage.sortDirection);
// 
//         if (!searchStorage.sortBy || !gridSortDirection) {
//             return SearchDefaultSortModel;
//         }
// 
//         return [
//             {
//                 field: searchStorage.sortBy as string,
//                 sort: gridSortDirection,
//             },
//         ] as SearchSortModel;
//     });
// 
//     useEffect(() => {
//         if (!localStorageKey || typeof window === 'undefined') {
//             return;
//         }
// 
//         window.localStorage.setItem(localStorageKey, JSON.stringify(toSearchStorage(filterModel, paginationModel, sortModel)));
//     }, [filterModel, localStorageKey, paginationModel, sortModel]);
// 
//     const params = useMemo<TypedPagination<TSortBy>>(() => {
//         const primarySort = sortModel[0];
//         const sortDirection = toApiSortDirection(primarySort?.sort);
//         const sortBy = primarySort?.field;
//         const baseParams = {
//             pageNumber: paginationModel.page + 1,
//             pageSize: paginationModel.pageSize,
//         };
// 
//         if (!sortableFields) {
//             return {
//                 ...baseParams,
//                 ...(sortDirection ? { sortDirection } : {}),
//                 ...(sortBy ? { sortBy: sortBy as TSortBy } : {}),
//             } as TypedPagination<TSortBy>;
//         }
// 
//         if (!sortBy) {
//             return {
//                 ...baseParams,
//                 ...(sortDirection ? { sortDirection } : {}),
//             };
//         }
// 
//         if (sortableFields.includes(sortBy as TSortBy)) {
//             return {
//                 ...baseParams,
//                 ...(sortDirection ? { sortDirection } : {}),
//                 sortBy: sortBy as TSortBy,
//             };
//         }
// 
//         return {
//             ...baseParams,
//         };
//     }, [paginationModel, sortModel, sortableFields]);
// 
//     const request = useMemo<TRequest>(
//         () =>
//             toApiFilters({
//                 items: filterModel.items,
//             }) as TRequest,
//         [filterModel.items],
//     );
// 
//     return {
//         search: {
//             filterModel,
//             paginationModel,
//             params,
//             request,
//             setFilterModel,
//             setPaginationModel,
//             setSortModel,
//             sortModel,
//         },
//     };
// }
// 
// void useSearchController;
// 
// 
// 
// 
