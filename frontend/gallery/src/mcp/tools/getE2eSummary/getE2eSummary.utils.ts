import { readFile } from 'node:fs/promises';
import ts from 'typescript';

export interface E2EStep {
    title: string;
}

export interface E2ETestCase {
    steps: E2EStep[];
    title: string;
}

export interface E2EDescribeBlock {
    describeBlocks: E2EDescribeBlock[];
    testCases: E2ETestCase[];
    title: string;
}

export interface E2ESpecOutline {
    describeBlocks: E2EDescribeBlock[];
    testCases: E2ETestCase[];
}

export interface E2ETestSummary {
    title: string;
    steps: string[];
}

export interface E2EDescribeSummary {
    title: string;
    describes: E2EDescribeSummary[];
    tests: E2ETestSummary[];
}

export interface E2ESummary {
    describes: E2EDescribeSummary[];
    tests: E2ETestSummary[];
}

interface CallMeta {
    title: string;
}

const getStringValue = (expression: ts.Expression | undefined): string | null => {
    if (!expression) {
        return null;
    }

    if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
        return expression.text.trim();
    }

    if (ts.isTemplateExpression(expression) && expression.templateSpans.length === 0) {
        return expression.head.text.trim();
    }

    return null;
};

const getMemberChain = (expression: ts.LeftHandSideExpression): string[] => {
    if (ts.isIdentifier(expression)) {
        return [expression.text];
    }

    if (ts.isPropertyAccessExpression(expression)) {
        return [...getMemberChain(expression.expression), expression.name.text];
    }

    if (ts.isCallExpression(expression)) {
        return getMemberChain(expression.expression);
    }

    return [];
};

const getCallExpressionFromExpression = (expression: ts.Expression): ts.CallExpression | null => {
    if (ts.isCallExpression(expression)) {
        return expression;
    }

    if (ts.isAwaitExpression(expression) && ts.isCallExpression(expression.expression)) {
        return expression.expression;
    }

    return null;
};

const getCallExpressionFromStatement = (statement: ts.Statement): ts.CallExpression | null => {
    if (!ts.isExpressionStatement(statement)) {
        return null;
    }

    return getCallExpressionFromExpression(statement.expression);
};

const isPlaywrightDescribeCall = (chain: string[]): boolean =>
    (chain[0] === 'test' && chain[1] === 'describe') || chain[0] === 'describe';

const isPlaywrightStepCall = (chain: string[]): boolean => chain[0] === 'test' && chain[1] === 'step';

const isPlaywrightTestCall = (chain: string[]): boolean => {
    if (chain[0] !== 'test') {
        return false;
    }

    if (chain[1] === 'describe' || chain[1] === 'info' || chain[1] === 'step') {
        return false;
    }

    return true;
};

const readCallbackBody = (node: ts.CallExpression): ts.Block | null => {
    const callback = node.arguments.find(
        (argument) => ts.isArrowFunction(argument) || ts.isFunctionExpression(argument),
    );

    if (!callback || (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback))) {
        return null;
    }

    if (!ts.isBlock(callback.body)) {
        return null;
    }

    return callback.body;
};

const parseDescribeMeta = (node: ts.CallExpression): CallMeta | null => {
    const chain = getMemberChain(node.expression);

    if (!isPlaywrightDescribeCall(chain)) {
        return null;
    }

    const title = getStringValue(node.arguments[0]);

    if (!title) {
        return null;
    }

    return {
        title,
    };
};

const parseTestMeta = (node: ts.CallExpression): CallMeta | null => {
    const chain = getMemberChain(node.expression);

    if (!isPlaywrightTestCall(chain)) {
        return null;
    }

    const title = getStringValue(node.arguments[0]);

    if (!title) {
        return null;
    }

    return {
        title,
    };
};

const parseStepMeta = (node: ts.CallExpression): CallMeta | null => {
    const chain = getMemberChain(node.expression);

    if (!isPlaywrightStepCall(chain)) {
        return null;
    }

    const title = getStringValue(node.arguments[0]);

    if (!title) {
        return null;
    }

    return {
        title,
    };
};

const extractStepsFromBlock = (block: ts.Block | null): E2EStep[] => {
    if (!block) {
        return [];
    }

    const steps: E2EStep[] = [];

    const visit = (node: ts.Node): void => {
        if (ts.isCallExpression(node)) {
            const meta = parseStepMeta(node);

            if (meta) {
                steps.push({
                    title: meta.title,
                });
            }
        }

        ts.forEachChild(node, visit);
    };

    visit(block);

    return steps;
};

const parseStatements = (statements: readonly ts.Statement[]): E2ESpecOutline => {
    const root: E2ESpecOutline = {
        describeBlocks: [],
        testCases: [],
    };

    const parseIntoDescribe = (targetDescribe: E2EDescribeBlock | null, entries: readonly ts.Statement[]): void => {
        entries.forEach((statement) => {
            const callExpression = getCallExpressionFromStatement(statement);

            if (!callExpression) {
                return;
            }

            const describeMeta = parseDescribeMeta(callExpression);

            if (describeMeta) {
                const describeBlockBody = readCallbackBody(callExpression);
                const describeBlock: E2EDescribeBlock = {
                    describeBlocks: [],
                    testCases: [],
                    title: describeMeta.title,
                };

                if (targetDescribe) {
                    targetDescribe.describeBlocks.push(describeBlock);
                } else {
                    root.describeBlocks.push(describeBlock);
                }

                if (!describeBlockBody) {
                    return;
                }

                parseIntoDescribe(describeBlock, describeBlockBody.statements);
                return;
            }

            const testMeta = parseTestMeta(callExpression);

            if (!testMeta) {
                return;
            }

            const testBlock = readCallbackBody(callExpression);
            const testCase: E2ETestCase = {
                steps: extractStepsFromBlock(testBlock),
                title: testMeta.title,
            };

            if (targetDescribe) {
                targetDescribe.testCases.push(testCase);
            } else {
                root.testCases.push(testCase);
            }
        });
    };

    parseIntoDescribe(null, statements);

    return root;
};

const toTestSummary = (testCase: E2ETestCase): E2ETestSummary => ({
    title: testCase.title,
    steps: testCase.steps.map((step) => step.title),
});

const toDescribeSummary = (describeBlock: E2EDescribeBlock): E2EDescribeSummary => ({
    title: describeBlock.title,
    describes: describeBlock.describeBlocks.map(toDescribeSummary),
    tests: describeBlock.testCases.map(toTestSummary),
});

export const toE2ESummary = (outline: E2ESpecOutline): E2ESummary => ({
    describes: outline.describeBlocks.map(toDescribeSummary),
    tests: outline.testCases.map(toTestSummary),
});

export const extractE2ESpecOutlineFromSource = (sourceCode: string, filePath?: string): E2ESpecOutline => {
    const scriptKind = filePath?.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const sourceFile = ts.createSourceFile(
        filePath ?? 'e2e-spec.ts',
        sourceCode,
        ts.ScriptTarget.Latest,
        true,
        scriptKind,
    );

    return parseStatements(sourceFile.statements);
};

export const extractE2ESpecOutlineFromFile = async (filePath: string): Promise<E2ESpecOutline> => {
    const sourceCode = await readFile(filePath, 'utf8');

    return extractE2ESpecOutlineFromSource(sourceCode, filePath);
};

export const extractE2ESummaryFromFile = async (filePath: string): Promise<E2ESummary> => {
    const outline = await extractE2ESpecOutlineFromFile(filePath);

    return toE2ESummary(outline);
};
