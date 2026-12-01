/**
 * ARCHIVAL EXAMPLE ONLY (retired Art implementation).
 * Original: shared/api/endpoints/user/propositions/updateProposition.ts
 * A typed PATCH request targeting one resource by ID, with distinct request/response types.
 *
 * This code is deliberately inactive: legacy `@iron-bro/contracts`, `@routes`,
 * `@clients` and Axios integrations were deleted. Adapt the idea to current
 * Iron Bro contracts and shared transport before implementing a write route.
 * Not compiled, imported, or re-exported by the package.
 */

/* Original source, retained verbatim for reference:
import type { AxiosResponse } from 'axios';

import type { Id, UpdateProposition_RequestPayload, UpdateProposition_ResponsePayload } from '@iron-bro/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const updateProposition = async (
    propositionId: Id,
    request: UpdateProposition_RequestPayload,
): Promise<AxiosResponse<UpdateProposition_ResponsePayload>> =>
    userApi.patch(userRoute.proposition.getById(propositionId), request)

*/
