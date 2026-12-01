import { Art_Select_Schema } from '@iron-bro/db/safe';
import { ContextType, type BusinessSchemaContext } from '@mcp/schemas/instruction';

export const BUSINESS_SCHEMA_CONTEXT = {
    type: ContextType.BUSINESS_SCHEMA,
    description: 'Set of business entities that interact with each other within this project.',
    content: {
        Art: Art_Select_Schema.description ?? 'no description',
    },
} satisfies BusinessSchemaContext;
