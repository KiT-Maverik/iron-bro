import { ListSignals_Input_Schema, VisitorListSignals_Output_Schema, catalogFacetKeys, withPublicCatalogSortDefaults } from '@iron-bro/contracts/api';
import type { ListSignals_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';
import { publicGet } from '../client';
import type { PublicApiOptions } from '../client';

export const listSignals = (input: ListSignals_Input, options?: PublicApiOptions) => {
    const params = ListSignals_Input_Schema.parse(withPublicCatalogSortDefaults(input));
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.area) query.set('area', params.area);
    if (params.setId) query.set('setId', params.setId);
    for (const key of catalogFacetKeys) if (params[key]) query.set(key, params[key]);
    if (params.sortBy) {
        query.set('sortBy', params.sortBy);
        query.set('sortOrder', params.sortOrder);
    }
    query.set('limit', String(params.limit));
    if (params.cursor) query.set('cursor', params.cursor);
    if (params.page !== undefined) query.set('page', String(params.page));
    return publicGet(
        `${apiModule.visitor}${visitorRoute.signal.index}?${query}`,
        VisitorListSignals_Output_Schema,
        options,
    );
};
