import { z } from 'zod';

import type { SortDirection } from '@art/db/safe';
import { sortDirections_Backend } from '@art/db/safe';

export const sortDirection_Backend_Schema = z.enum(sortDirections_Backend);

export const sortDirections_Frontend: Lowercase<SortDirection>[] = ['asc', 'desc'] as const;

export const sortDirection_Frontend_Schema = z.enum(
    sortDirections_Frontend
);
