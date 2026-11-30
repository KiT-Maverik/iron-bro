export type Logger = {
    createdAt: Date;
    createdById: string;
    modifiedAt: Date;
    modifiedById: string;
};

export type SortDirection = 'ASC' | 'DESC';

export type OrderBy_Clause<TField extends string = string> = {
    sortBy?: TField;
    sortDirection?: SortDirection;
};

export type LiteralStringTuple = readonly [string, ...string[]];
