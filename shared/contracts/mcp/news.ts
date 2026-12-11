import { z } from 'zod';
import { newsConstraints } from '@iron-bro/db/safe';
import { NewsItem_Schema } from '../api/news';

export const GetNews_Input_Schema = z.object({}).strict().describe(
    'Fetch news since the last consumed update for the authenticated Iron Bro; no arguments.',
);
export const GetNews_Output_Schema = z
    .object({
        news: z.array(NewsItem_Schema).max(newsConstraints.agentBatchSize).describe(
            'Chronologically ordered new updates, up to ten per call.',
        ),
        hasMore: z.boolean().describe('Whether additional unseen updates remain for this Iron Bro.'),
    })
    .strict()
    .describe('Updates consumed for the verified MCP agent only; each call advances its cursor.');
export type GetNews_Input = z.input<typeof GetNews_Input_Schema>;
export type GetNews_Output = z.output<typeof GetNews_Output_Schema>;
