import { ContextType, type GlossaryContext } from '@mcp/schemas/instruction';

export const GLOSSARY_CONTEXT = {
    type: ContextType.GLOSSARY,
    description:
        'Glossary of terms that may appear in project documentation and should be interpreted consistently by the agent.',
    content: {
        Read: 'In this project, "Read" means "read and follow".',
        Rule: 'Rule is a policy rule object with keys r and optional sr. r is the mandatory base rule statement. sr is an optional array of sub-rules that clarify or extend r.',
        SF: 'Suffix file.',
        TERP: 'Token Efficient Reading Protocol.',
        Requirement: 'A requirement is the test name that defines expected behavior.',
    },
} satisfies GlossaryContext;
