import type { Paginator_QueryParams_Parsed } from '@art/db/safe/types';

export const getCurrentPage = ({ limit, offset }: Paginator_QueryParams_Parsed): number =>
    Math.floor(offset / limit) + 1;
