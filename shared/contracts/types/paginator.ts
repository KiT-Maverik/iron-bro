import { Paginator_QueryParams_Parsed, PaginatorLimit_Options_Parsed } from '@art/db/safe/types';

export type Paginator_Response = Paginator_QueryParams_Parsed & {
    total: number;
};

export type Paginator_ClientView = Pick<Paginator_Response, 'total'> & {
    current: number;
    page: number;
    pageSize: PaginatorLimit_Options_Parsed;
};

