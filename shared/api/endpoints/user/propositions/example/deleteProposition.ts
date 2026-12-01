/**
 * ARCHIVAL EXAMPLE ONLY (retired Art implementation).
 * Original: shared/api/endpoints/user/propositions/deleteProposition.ts
 * A DELETE request by ID with an intentionally empty response.
 *
 * This code is deliberately inactive: legacy `@iron-bro/contracts`, `@routes`,
 * `@clients` and Axios integrations were deleted. Adapt the idea to current
 * Iron Bro contracts and shared transport before implementing a write route.
 * Not compiled, imported, or re-exported by the package.
 */

/* Original source, retained verbatim for reference:
import type { AxiosResponse } from 'axios';

import type { Id } from '@iron-bro/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const deleteProposition = async (propositionId: Id): Promise<AxiosResponse<void>> =>
    userApi.delete(userRoute.proposition.getById(propositionId))

*/
