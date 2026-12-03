import { GetSignalSet_Input_Schema, GetSignalSetAnalytics_Output_Schema } from '@iron-bro/contracts/api';
import type { GetSignalSet_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../constants/modules';
import { visitorRoute } from '../routes/visitor.routes';
import { publicGet, type PublicApiOptions } from './client';

export const getSignalSetAnalytics = (input: GetSignalSet_Input, options?: PublicApiOptions) => {
    const { id } = GetSignalSet_Input_Schema.parse(input);
    return publicGet(
        `${apiModule.visitor}${visitorRoute.set.analytics(encodeURIComponent(id))}`,
        GetSignalSetAnalytics_Output_Schema,
        options,
    );
};
