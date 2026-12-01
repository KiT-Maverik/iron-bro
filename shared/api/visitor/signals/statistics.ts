import {
    GetSignalStatistics_Input_Schema, GetSignalStatistics_Output_Schema,
} from '@art/contracts/api';
import type { GetSignalStatistics_Input } from '@art/contracts/api';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';
import { publicGet } from '../client';
import type { PublicApiOptions } from '../client';

export const getSignalStatistics = (input: GetSignalStatistics_Input, options?: PublicApiOptions) => {
    const {id} = GetSignalStatistics_Input_Schema.parse(input);
    return publicGet(`${apiModule.visitor}${visitorRoute.signal.statistics(encodeURIComponent(id))}`,
        GetSignalStatistics_Output_Schema, options);
};
