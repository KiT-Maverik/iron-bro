import type { LiteralStringTuple } from './common';

export type StringFilterOperator =
    | 'contains'
    | 'doesNotContain'
    | 'equals'
    | 'doesNotEqual'
    | 'startsWith'
    | 'endsWith'
    | 'isEmpty'
    | 'isNotEmpty'
    | 'isAnyOf';

export type NumberFilterOperator = '=' | '!=' | '>' | '>=' | '<' | '<=' | 'isEmpty' | 'isNotEmpty' | 'isAnyOf';

export type BulkFilterOperator = 'isAnyOf' | 'isNoneOf';

export type DateFilterOperator =
    'is' | 'not' | 'after' | 'onOrAfter' | 'before' | 'onOrBefore' | 'isEmpty' | 'isNotEmpty';

export type RangeFilterOperator = 'between' | 'notBetween';

export type FilterOperator =
    StringFilterOperator | NumberFilterOperator | BulkFilterOperator | DateFilterOperator | RangeFilterOperator;

export type FilterFieldKeys = LiteralStringTuple;

export type FilterValue = string | string[];

export type StringFilter<TField extends string = string> = {
    field: TField;
    operator: StringFilterOperator;
    value?: FilterValue;
};

export type NumberFilter<TField extends string = string> = {
    field: TField;
    operator: NumberFilterOperator;
    value?: FilterValue;
};

export type DateFilter<TField extends string = string> = {
    field: TField;
    operator: DateFilterOperator;
    value?: FilterValue;
};

export type BulkFilter<TField extends string = string> = {
    field: TField;
    operator: BulkFilterOperator;
    value?: FilterValue;
};

export type RangeFilter<TField extends string = string> = {
    field: TField;
    operator: RangeFilterOperator;
    value?: FilterValue;
};

export type Filter<TField extends string = string> =
    StringFilter<TField> | NumberFilter<TField> | DateFilter<TField> | BulkFilter<TField> | RangeFilter<TField>;

export type Filter_Clause<TFilter extends Filter = Filter> = {
    filters?: TFilter[];
};
