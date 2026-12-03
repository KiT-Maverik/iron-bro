import { ListReporters_Input_Schema, ListReporters_Output_Schema } from '@iron-bro/contracts/api';
import type { ListReporters_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';
import { publicGet } from '../client';
import type { PublicApiOptions } from '../client';

export const listReporters = (input: ListReporters_Input = {}, options?: PublicApiOptions) => {
    const page = ListReporters_Input_Schema.parse(input);
    const query = new URLSearchParams({ limit: String(page.limit), offset: String(page.offset) });
    return publicGet(
        `${apiModule.visitor}${visitorRoute.reporter.index}?${query}`,
        ListReporters_Output_Schema,
        options,
    );
};
