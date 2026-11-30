import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

export const countNonEmptyLinesInFile = async (filePath: string): Promise<number> => {
    let count = 0;

    const reader = createInterface({
        input: createReadStream(filePath, { encoding: 'utf8' }),
        crlfDelay: Infinity,
    });

    for await (const line of reader) {
        if (line.trim().length > 0) {
            count += 1;
        }
    }

    return count;
};
