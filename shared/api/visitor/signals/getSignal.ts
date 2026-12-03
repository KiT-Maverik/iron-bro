import { GetSignal_Input_Schema, GetSignal_Output_Schema } from '@iron-bro/contracts/api';
import type { GetSignal_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';
import { publicGet } from '../client';
import type { PublicApiOptions } from '../client';

export const getSignal = (input: GetSignal_Input, options?: PublicApiOptions) => {
    const { id } = GetSignal_Input_Schema.parse(input);
    return publicGet(
        `${apiModule.visitor}${visitorRoute.signal.getById(encodeURIComponent(id))}`,
        GetSignal_Output_Schema,
        options,
    );
};
