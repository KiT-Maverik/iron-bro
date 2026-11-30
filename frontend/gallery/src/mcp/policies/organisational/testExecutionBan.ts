import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';

export const testExecutionBan: Policy = {
    name: POLICY.TEST_EXECUTION_BAN,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Forbids test execution.',
    rules: [
        { r: 'Do not execute tests by default.' },
        { r: 'If confidence requires tests, stop and confirm routing to a testing activity first.' },
    ],
    exceptions: [
        {
            description:
                'Skip this ban when the user explicitly requests test execution for the current task, regardless of activity type.',
            fallback: {
                rules: [
                    {
                        r: 'Allow test execution because the user explicitly requested it for the current task.',
                    },
                ],
            },
        },
        {
            description: `Skip this ban for testing activities.`,
            activeInstructionType: [
                INSTRUCTION_TYPE.CONTRACT_TESTING,
                INSTRUCTION_TYPE.E2E_TESTING,
                INSTRUCTION_TYPE.FRONTEND_UNIT_TESTING,
                INSTRUCTION_TYPE.UNIT_TESTING,
            ],
            fallback: {
                rules: [
                    {
                        r: 'Allow test execution when the active instruction type is a testing activity.',
                    },
                ],
            },
        },
    ],
    rationale: [
        'Intermediate implementation states across multiple prompts are often unstable for reliable test signal.',
        'Early test runs spend time and tokens on premature validation.',
        'Premature execution increases drift risk into test-focused activity before implementation is complete.',
    ],
    scope: {
        path: 'src/**',
    },
};
