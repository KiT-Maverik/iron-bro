import { apiModule } from '../constants/modules';

/** Trusted server-to-server account API, not a browser-public endpoint. */
export const userRoute = {
    reporterProfile: `${apiModule.user}reporter-profile`,
} as const;
