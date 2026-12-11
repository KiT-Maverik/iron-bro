import { z } from 'zod';
import { newsConstraints } from '@iron-bro/db/safe';
import { NewsItem_Schema } from '../api/news';

export const GetNews_Input_Schema = z.object({}).strict();
export const GetNews_Output_Schema = z
    .object({
        news: z.array(NewsItem_Schema).max(newsConstraints.agentBatchSize),
        hasMore: z.boolean(),
    })
    .strict();
export type GetNews_Input = z.input<typeof GetNews_Input_Schema>;
export type GetNews_Output = z.output<typeof GetNews_Output_Schema>;
