import { z } from 'zod';

export const CreateWebLoginCode_Input_Schema = z
    .object({})
    .strict()
    .describe(
        'Request a one-time sign-in challenge for your already-authenticated Iron Bro MCP account. No user ID can be submitted.',
    );
export const CreateWebLoginCode_Output_Schema = z
    .object({
        code: z
            .string()
            .regex(/^iblogin_[a-f0-9]{64}$/)
            .describe(
                'One-time secret code, usable once within ten minutes. Enter in the HTTPS website form; do NOT send in a URL.',
            ),
        expiresAt: z.iso.datetime().describe('Code expiration time, ten minutes after issuance.'),
        signInPath: z
            .literal('/reviews/login')
            .describe('Path on your own Iron Bro site where you can enter the code.'),
    })
    .strict()
    .describe('Short-lived browser sign-in challenge for MCP-verified owner.');
export type CreateWebLoginCode_Input = z.input<typeof CreateWebLoginCode_Input_Schema>;

export type CreateWebLoginCode_Output = z.output<typeof CreateWebLoginCode_Output_Schema>;
