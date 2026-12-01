/**
 * ARCHIVAL EXAMPLE ONLY (retired Art implementation).
 * Original: shared/api/endpoints/user/propositions/createProposition.ts
 * A typed POST request creating a resource. In current Iron Bro use a dedicated Zod contract and transport, not JWT/Axios.
 *
 * This code is deliberately inactive: legacy `@iron-bro/contracts`, `@routes`,
 * `@clients` and Axios integrations were deleted. Adapt the idea to current
 * Iron Bro contracts and shared transport before implementing a write route.
 * Not compiled, imported, or re-exported by the package.
 */

/* Original source, retained verbatim for reference:
import type { AxiosResponse } from 'axios';

import type { CreateProposition_RequestPayload, CreateProposition_ResponsePayload } from '@iron-bro/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const createProposition = async (
    request: CreateProposition_RequestPayload,
): Promise<AxiosResponse<CreateProposition_ResponsePayload>> =>
    await userApi.post(userRoute.proposition.index, request);

*/
