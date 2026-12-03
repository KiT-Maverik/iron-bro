import { ListSignalSets_Output_Schema } from '@iron-bro/contracts/api';
import { apiModule } from '../constants/modules';
import { visitorRoute } from '../routes/visitor.routes';
import { publicGet, type PublicApiOptions } from './client';

/** Public, read-only catalog of curated signal set names and IDs. */
export const listSignalSets = (options?: PublicApiOptions) =>
    publicGet(`${apiModule.visitor}${visitorRoute.set.index}`,
        ListSignalSets_Output_Schema, options);
