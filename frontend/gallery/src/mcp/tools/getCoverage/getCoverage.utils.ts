import { readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';

import { PERSISTENT_FILE } from '@mcp/constants';
import { FUNCTIONAL_ZONE, type FunctionalZone } from '@mcp/schemas';

export const DEFAULT_COVERAGE_THRESHOLD = 95;

type CoverageStatementMapValue = {
    start: {
        line: number;
    };
};

type CoverageFileRecord = {
    s?: Record<string, number>;
    statementMap?: Record<string, CoverageStatementMapValue>;
};

export type CoverageCandidate = {
    coveredLines: number;
    filePath: string;
    lineCoverage: number;
    totalLines: number;
    uncoveredLines: Array<number | string>;
};

export type ZoneCoverageResult = {
    coverageSourcePath: string;
    functionalZone: FunctionalZone;
    threshold: number;
    files: CoverageCandidate[];
};

const toPosix = (value: string): string => value.replaceAll('\\', '/');

const toRepositoryRelativePath = (filePath: string): string => {
    const absolutePath = resolve(filePath);
    return toPosix(relative(process.cwd(), absolutePath));
};

const isWithinZone = (relativePath: string, functionalZone: FunctionalZone): boolean => {
    const zonePath = FUNCTIONAL_ZONE[functionalZone];
    return relativePath === zonePath || relativePath.startsWith(`${zonePath}/`);
};

const toUncoveredLineRanges = (uncoveredLines: number[]): Array<number | string> => {
    if (uncoveredLines.length === 0) {
        return [];
    }

    const ranges: Array<number | string> = [];
    let start = uncoveredLines[0];
    let end = uncoveredLines[0];

    for (let index = 1; index < uncoveredLines.length; index += 1) {
        const lineNumber = uncoveredLines[index];
        if (lineNumber === end + 1) {
            end = lineNumber;
            continue;
        }

        if (end - start + 1 > 3) {
            ranges.push(`${start}-${end}`);
        } else {
            for (let current = start; current <= end; current += 1) {
                ranges.push(current);
            }
        }

        start = lineNumber;
        end = lineNumber;
    }

    if (end - start + 1 > 3) {
        ranges.push(`${start}-${end}`);
    } else {
        for (let current = start; current <= end; current += 1) {
            ranges.push(current);
        }
    }

    return ranges;
};

const toLineCoverage = (coverageRecord: CoverageFileRecord): CoverageCandidate | null => {
    const statements = coverageRecord.statementMap ?? {};
    const hits = coverageRecord.s ?? {};

    const totalLineSet = new Set<number>();
    const coveredLineSet = new Set<number>();

    for (const [statementId, statementMap] of Object.entries(statements)) {
        const lineNumber = statementMap.start.line;
        totalLineSet.add(lineNumber);
        if ((hits[statementId] ?? 0) > 0) {
            coveredLineSet.add(lineNumber);
        }
    }

    if (totalLineSet.size === 0) {
        return null;
    }

    const totalLines = totalLineSet.size;
    const coveredLines = coveredLineSet.size;
    const lineCoverage = Number(((coveredLines / totalLines) * 100).toFixed(2));
    const uncoveredLines = Array.from(totalLineSet)
        .filter((lineNumber) => !coveredLineSet.has(lineNumber))
        .sort((left, right) => left - right);

    return {
        coveredLines,
        filePath: '',
        lineCoverage,
        totalLines,
        uncoveredLines: toUncoveredLineRanges(uncoveredLines),
    };
};

export const getCoverageForZone = async (
    functionalZone: FunctionalZone,
    threshold: number = DEFAULT_COVERAGE_THRESHOLD,
): Promise<ZoneCoverageResult> => {
    const coverageSourcePath = resolve(process.cwd(), PERSISTENT_FILE.UNIT_COVERAGE_JSON);
    const rawCoverageJson = await readFile(coverageSourcePath, 'utf8');
    const coverageByFile = JSON.parse(rawCoverageJson) as Record<string, CoverageFileRecord>;

    const files = Object.entries(coverageByFile)
        .map(([filePath, coverageRecord]) => {
            const relativePath = toRepositoryRelativePath(filePath);
            if (!isWithinZone(relativePath, functionalZone)) {
                return null;
            }

            const lineCoverage = toLineCoverage(coverageRecord);
            if (!lineCoverage || lineCoverage.lineCoverage > threshold) {
                return null;
            }

            return {
                ...lineCoverage,
                filePath: relativePath,
            };
        })
        .filter((entry): entry is CoverageCandidate => entry !== null)
        .sort((left, right) => {
            if (left.lineCoverage === right.lineCoverage) {
                return left.filePath.localeCompare(right.filePath);
            }
            return left.lineCoverage - right.lineCoverage;
        });

    return {
        coverageSourcePath: toRepositoryRelativePath(coverageSourcePath),
        files,
        functionalZone,
        threshold,
    };
};
