import { ListSignalSets_Input_Schema, ListSignalSets_Output_Schema } from '@iron-bro/contracts/api';
import type { ListSignalSets_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../constants/modules';
import { visitorRoute } from '../routes/visitor.routes';
import { publicGet, type PublicApiOptions } from './client';

/** Public paginated catalog; options stay first to preserve existing callers. */
export const listSignalSets = (options?: PublicApiOptions, input: ListSignalSets_Input = {}) => {
    const { limit, page = 1, ...filters } = ListSignalSets_Input_Schema.parse(input);
    const query = new URLSearchParams({ limit: String(limit), page: String(page) });
    for (const [key, value] of Object.entries(filters)) if (value !== undefined) query.set(key, value);
    return publicGet(apiModule.visitor + visitorRoute.set.index + '?' + query, ListSignalSets_Output_Schema, options);
};
