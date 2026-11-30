import type { ObjectStringNumbersAsNumbers, StringNumberAsNumber } from './transformer.types';

export type PaginatorLimit_Options = '12' | '24' | '48' | '72' | '96';

export type PaginatorLimit_Options_Parsed = StringNumberAsNumber<PaginatorLimit_Options>;

export type Paginator_QueryParams = {
    limit: PaginatorLimit_Options;
    offset: string;
};

export type Paginator_QueryParams_Parsed = ObjectStringNumbersAsNumbers<Paginator_QueryParams>;

export type Paginator_Response = Paginator_QueryParams_Parsed & {
    total: number;
};
