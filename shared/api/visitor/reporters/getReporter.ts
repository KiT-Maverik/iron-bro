import { GetReporter_Input_Schema, GetReporter_Output_Schema } from '@iron-bro/contracts/api';
import type { GetReporter_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';
import { publicGet } from '../client';
import type { PublicApiOptions } from '../client';

export const getReporter = (input: GetReporter_Input, options?: PublicApiOptions) => {
    const page = GetReporter_Input_Schema.parse(input);
    const query = new URLSearchParams({ limit: String(page.limit), offset: String(page.offset) });
    return publicGet(
        `${apiModule.visitor}${visitorRoute.reporter.getById(encodeURIComponent(page.id))}?${query}`,
        GetReporter_Output_Schema,
        options,
    );
};
