import { readFile } from 'node:fs/promises';
import ts from 'typescript';

export interface UnitSpecTestCase {
    title: string;
}

export interface UnitSpecDescribeBlock {
    describeBlocks: UnitSpecDescribeBlock[];
    testCases: UnitSpecTestCase[];
    title: string;
}

export interface UnitSpecOutline {
    describeBlocks: UnitSpecDescribeBlock[];
    testCases: UnitSpecTestCase[];
}

export interface UnitSpecDescribeSummary {
    title: string;
    describes: UnitSpecDescribeSummary[];
    tests: string[];
}

export interface UnitSpecSummary {
    describes: UnitSpecDescribeSummary[];
    tests: string[];
}

const getStringArgument = (argument: ts.Expression | undefined): string | null => {
    if (!argument) {
        return null;
    }

    if (ts.isStringLiteral(argument) || ts.isNoSubstitutionTemplateLiteral(argument)) {
        return argument.text.trim();
    }

    if (ts.isTemplateExpression(argument) && argument.templateSpans.length === 0) {
        return argument.head.text.trim();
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

const parseDescribeCall = (node: ts.CallExpression): string | null => {
    const chain = getMemberChain(node.expression);

    if (chain[0] !== 'describe') {
        return null;
    }

    return getStringArgument(node.arguments[0]);
};

const parseTestCall = (node: ts.CallExpression): string | null => {
    const chain = getMemberChain(node.expression);
    const rootName = chain[0];

    if (rootName !== 'it' && rootName !== 'test') {
        return null;
    }

    return getStringArgument(node.arguments[0]);
};

const readDescribeBodyStatements = (node: ts.CallExpression): ts.Statement[] => {
    const callback = node.arguments[1];

    if (!callback || (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback))) {
        return [];
    }

    if (!ts.isBlock(callback.body)) {
        return [];
    }

    return callback.body.statements.filter(ts.isStatement);
};

const parseStatements = (statements: readonly ts.Statement[]): UnitSpecOutline => {
    const root: UnitSpecOutline = {
        describeBlocks: [],
        testCases: [],
    };

    const parseIntoDescribe = (
        targetDescribe: UnitSpecDescribeBlock | null,
        entries: readonly ts.Statement[],
    ): void => {
        entries.forEach((statement) => {
            if (!ts.isExpressionStatement(statement) || !ts.isCallExpression(statement.expression)) {
                return;
            }

            const callExpression = statement.expression;
            const describeTitle = parseDescribeCall(callExpression);

            if (describeTitle) {
                const describeBlock: UnitSpecDescribeBlock = {
                    describeBlocks: [],
                    testCases: [],
                    title: describeTitle,
                };

                if (targetDescribe) {
                    targetDescribe.describeBlocks.push(describeBlock);
                } else {
                    root.describeBlocks.push(describeBlock);
                }

                parseIntoDescribe(describeBlock, readDescribeBodyStatements(callExpression));
                return;
            }

            const testTitle = parseTestCall(callExpression);

            if (!testTitle) {
                return;
            }

            const testCase: UnitSpecTestCase = {
                title: testTitle,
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

const toDescribeSummary = (describeBlock: UnitSpecDescribeBlock): UnitSpecDescribeSummary => ({
    title: describeBlock.title,
    describes: describeBlock.describeBlocks.map(toDescribeSummary),
    tests: describeBlock.testCases.map((testCase) => testCase.title),
});

export const toUnitSpecSummary = (outline: UnitSpecOutline): UnitSpecSummary => ({
    describes: outline.describeBlocks.map(toDescribeSummary),
    tests: outline.testCases.map((testCase) => testCase.title),
});

export const extractUnitSpecOutlineFromSource = (sourceCode: string, filePath?: string): UnitSpecOutline => {
    const scriptKind = filePath?.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const sourceFile = ts.createSourceFile(
        filePath ?? 'unit-spec.ts',
        sourceCode,
        ts.ScriptTarget.Latest,
        true,
        scriptKind,
    );

    return parseStatements(sourceFile.statements);
};

export const extractUnitSpecOutlineFromFile = async (filePath: string): Promise<UnitSpecOutline> => {
    const sourceCode = await readFile(filePath, 'utf8');
    return extractUnitSpecOutlineFromSource(sourceCode, filePath);
};

export const extractUnitSpecSummaryFromFile = async (filePath: string): Promise<UnitSpecSummary> => {
    const outline = await extractUnitSpecOutlineFromFile(filePath);

    return toUnitSpecSummary(outline);
};
