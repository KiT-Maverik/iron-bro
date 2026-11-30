import { z } from 'zod';
import type { ZodType } from 'zod';
import type { GridSortModel } from '@mui/x-data-grid';

import type { LiteralStringTuple } from '@art/db/safe';

import { sortDirection_Frontend_Schema } from '@common';

export const createSortingMuiGridSchema = <TFields extends LiteralStringTuple>(sortableFields: TFields) => {
    const schema = z.array(
        z.object({
            field: z.enum(sortableFields),
            sort: sortDirection_Frontend_Schema,
        }),
    ) satisfies ZodType<GridSortModel>;

    return schema;
};
