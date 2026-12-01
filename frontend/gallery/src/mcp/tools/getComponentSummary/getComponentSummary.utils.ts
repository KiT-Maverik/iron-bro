import { readFile } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';

export interface ComponentSummary {
    api: string[];
    componentDescription: string | null;
    componentName: string;
    deps: string[];
    propsTypeCode: string | null;
}

interface ComponentDeclarationMeta {
    description: string | null;
    name: string;
    propsTypeName: string | null;
}

const FE_COMPONENT_NAME_SUFFIX = '.fe';

const normalizeComponentFileBasename = (fileBasename: string): string =>
    fileBasename.endsWith(FE_COMPONENT_NAME_SUFFIX)
        ? fileBasename.slice(0, -FE_COMPONENT_NAME_SUFFIX.length)
        : fileBasename;

const getPreferredComponentNameFromFilePath = (filePath?: string): string | null => {
    if (!filePath) {
        return null;
    }

    const extension = path.extname(filePath);

    if (!extension) {
        return null;
    }

    return normalizeComponentFileBasename(path.basename(filePath, extension));
};

const toPascalCase = (value: string): string =>
    value
        .split(/[^a-zA-Z0-9]+/)
        .filter(Boolean)
        .map((token) => `${token.charAt(0).toUpperCase()}${token.slice(1)}`)
        .join('');

const normalizeMultilineText = (value: string): string =>
    value
        .split('\n')
        .map((line) => line.trim())
        .join('\n')
        .trim();

const readJSDocDescription = (node: ts.Node): string | null => {
    const jsDocs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc);

    if (jsDocs.length === 0) {
        return null;
    }

    const primaryDoc = jsDocs[jsDocs.length - 1];
    const comment = primaryDoc.comment;

    if (!comment) {
        return null;
    }

    if (typeof comment === 'string') {
        const normalized = normalizeMultilineText(comment);

        return normalized.length > 0 ? normalized : null;
    }

    const text = comment
        .map((part) => (typeof part === 'string' ? part : part.text))
        .join('')
        .trim();
    const normalized = normalizeMultilineText(text);

    return normalized.length > 0 ? normalized : null;
};

const getTypeNameFromTypeNode = (typeNode: ts.TypeNode | undefined): string | null => {
    if (!typeNode || !ts.isTypeReferenceNode(typeNode) || !ts.isIdentifier(typeNode.typeName)) {
        return null;
    }

    return typeNode.typeName.text;
};

const readComponentDeclarationMeta = (statement: ts.Statement): ComponentDeclarationMeta | null => {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
        const firstParameter = statement.parameters[0];

        return {
            description: readJSDocDescription(statement),
            name: statement.name.text,
            propsTypeName: getTypeNameFromTypeNode(firstParameter?.type),
        };
    }

    if (!ts.isVariableStatement(statement)) {
        return null;
    }

    const declaration = statement.declarationList.declarations.find(
        (entry) =>
            ts.isIdentifier(entry.name) &&
            entry.initializer &&
            (ts.isArrowFunction(entry.initializer) || ts.isFunctionExpression(entry.initializer)),
    );

    if (!declaration || !ts.isIdentifier(declaration.name) || !declaration.initializer) {
        return null;
    }

    const initializer = declaration.initializer;

    if (!ts.isArrowFunction(initializer) && !ts.isFunctionExpression(initializer)) {
        return null;
    }

    const firstParameter = initializer.parameters[0];

    return {
        description: readJSDocDescription(statement),
        name: declaration.name.text,
        propsTypeName: getTypeNameFromTypeNode(firstParameter?.type),
    };
};

const readTypeText = (sourceFile: ts.SourceFile, node: ts.Node): string =>
    node.getText(sourceFile).replace(/\r\n/g, '\n').trim();

const readPropsTypeMeta = (
    sourceFile: ts.SourceFile,
    propsTypeName: string | null,
): ComponentSummary['propsTypeCode'] => {
    if (!propsTypeName) {
        return null;
    }

    const statement = sourceFile.statements.find((entry) => {
        if (ts.isInterfaceDeclaration(entry)) {
            return entry.name.text === propsTypeName;
        }

        if (ts.isTypeAliasDeclaration(entry)) {
            return entry.name.text === propsTypeName;
        }

        return false;
    });

    if (!statement) {
        return null;
    }

    if (ts.isInterfaceDeclaration(statement)) {
        return readTypeText(sourceFile, statement);
    }

    if (ts.isTypeAliasDeclaration(statement)) {
        return readTypeText(sourceFile, statement);
    }

    return null;
};

const toLowerFirstCharacter = (value: string): string => {
    if (value.length === 0) {
        return value;
    }

    return `${value.charAt(0).toLowerCase()}${value.slice(1)}`;
};

const normalizeEndpointImportName = (value: string): string => {
    const withoutUsePrefix = value.startsWith('use') && value.length > 3 ? value.slice(3) : value;

    return toLowerFirstCharacter(withoutUsePrefix);
};

const readImportIdentifiers = (declaration: ts.ImportDeclaration): string[] => {
    const clause = declaration.importClause;

    if (!clause) {
        return [];
    }

    const names: string[] = [];

    if (clause.name) {
        names.push(clause.name.text);
    }

    if (!clause.namedBindings) {
        return names;
    }

    if (ts.isNamespaceImport(clause.namedBindings)) {
        names.push(clause.namedBindings.name.text);
        return names;
    }

    clause.namedBindings.elements.forEach((element) => {
        names.push(element.name.text);
    });

    return names;
};

const readApiImports = (sourceFile: ts.SourceFile): string[] => {
    const names = sourceFile.statements
        .filter(ts.isImportDeclaration)
        .filter((statement) => {
            const moduleSpecifier = statement.moduleSpecifier;

            return ts.isStringLiteral(moduleSpecifier) && moduleSpecifier.text.startsWith('@iron-bro/api-hooks');
        })
        .flatMap(readImportIdentifiers)
        .map(normalizeEndpointImportName)
        .filter((name) => name.length > 0);

    return Array.from(new Set(names)).sort((left, right) => left.localeCompare(right));
};

const readComponentDependencies = (sourceFile: ts.SourceFile): string[] => {
    const names = sourceFile.statements
        .filter(ts.isImportDeclaration)
        .filter((statement) => {
            const moduleSpecifier = statement.moduleSpecifier;

            if (!ts.isStringLiteral(moduleSpecifier)) {
                return false;
            }

            const importPath = moduleSpecifier.text;

            if (!importPath.startsWith('@/components/')) {
                return false;
            }

            return importPath.includes('/layout') || importPath.includes('/pages') || importPath.includes('/widgets');
        })
        .flatMap(readImportIdentifiers)
        .filter((name) => name.length > 0);

    return Array.from(new Set(names)).sort((left, right) => left.localeCompare(right));
};

export const extractComponentSummaryFromSource = (sourceCode: string, filePath?: string): ComponentSummary => {
    const scriptKind = filePath?.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const sourceFile = ts.createSourceFile(
        filePath ?? 'component.tsx',
        sourceCode,
        ts.ScriptTarget.Latest,
        true,
        scriptKind,
    );

    const declarationCandidates = sourceFile.statements
        .map(readComponentDeclarationMeta)
        .filter((entry): entry is ComponentDeclarationMeta => Boolean(entry));
    const preferredComponentName = getPreferredComponentNameFromFilePath(filePath);
    const preferredPascalCaseName = preferredComponentName ? toPascalCase(preferredComponentName) : null;
    const declarationMeta =
        declarationCandidates.find((candidate) => candidate.name === preferredComponentName) ??
        declarationCandidates.find((candidate) => candidate.name === preferredPascalCaseName) ??
        declarationCandidates[0];

    if (!declarationMeta) {
        return {
            api: [],
            componentDescription: null,
            componentName: 'UnknownComponent',
            deps: [],
            propsTypeCode: null,
        };
    }

    const api = readApiImports(sourceFile);
    const deps = readComponentDependencies(sourceFile);
    const propsTypeCode = readPropsTypeMeta(sourceFile, declarationMeta.propsTypeName);

    return {
        api,
        componentDescription: declarationMeta.description,
        componentName: declarationMeta.name,
        deps,
        propsTypeCode,
    };
};

export const extractComponentSummaryFromFile = async (filePath: string): Promise<ComponentSummary> => {
    const sourceCode = await readFile(filePath, 'utf8');

    return extractComponentSummaryFromSource(sourceCode, filePath);
};
