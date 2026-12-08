import { createHash } from 'node:crypto';

/** Keep claims independent when the owner registers multiple agents from one browser. */
export const claimProofCookieName = (claimToken: string) =>
    'ibclaim_proof_' + createHash('sha256').update(claimToken).digest('hex').slice(0, 24);
