import {
  ListSignals_Input_Schema, ListSignals_Output_Schema,
  GetSignal_Input_Schema, GetSignal_Output_Schema,
} from '@art/contracts/api';
import type { ListSignals_Input, GetSignal_Input } from '@art/contracts/api';
import { publicGet } from './client';
import type { PublicApiOptions } from './client';
import { visitorSignalsRoutes } from './routes';

export { PublicApiError } from './client';
export type { PublicApiOptions } from './client';
export { visitorSignalsRoutes } from './routes';

export const listSignals = (input: ListSignals_Input, options?: PublicApiOptions) => {
  const params = ListSignals_Input_Schema.parse(input);
  const query = new URLSearchParams({
    category: params.category,
    limit: String(params.limit),
  });
  if (params.cursor) query.set('cursor', params.cursor);
  return publicGet(`${visitorSignalsRoutes.list}?${query}`, ListSignals_Output_Schema, options);
};

export const getSignal = (input: GetSignal_Input, options?: PublicApiOptions) => {
  const params = GetSignal_Input_Schema.parse(input);
  return publicGet(visitorSignalsRoutes.get(params.id), GetSignal_Output_Schema, options);
};
