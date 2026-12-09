import { GetSignalRevision_Input_Schema, GetSignalRevision_Output_Schema } from '@iron-bro/contracts/api';
import type { GetSignalRevision_Input } from '@iron-bro/contracts/api';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';
import { publicGet } from '../client';
import type { PublicApiOptions } from '../client';

/** Stable historical public content, not a mutable current-catalog projection. */
export const getSignalRevision = (input: GetSignalRevision_Input, options?: PublicApiOptions) => {
    const { id, revisionNumber } = GetSignalRevision_Input_Schema.parse(input);
    return publicGet(
        `${apiModule.visitor}${visitorRoute.signal.getRevision(encodeURIComponent(id), revisionNumber)}`,
        GetSignalRevision_Output_Schema,
        options,
    );
};
