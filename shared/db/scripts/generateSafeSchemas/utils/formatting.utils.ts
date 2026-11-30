import type { StringTransformOptions } from './types';

export const quote = (value: string): string => JSON.stringify(value);

export const propertyKey = (value: string): string => (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(value) ? value : quote(value));

export const indent = (value: string, spaces: number): string => {
    const prefix = ' '.repeat(spaces);

    return value
        .split('\n')
        .map((line) => `${prefix}${line}`)
        .join('\n');
};

export const emitRegExp = (value: RegExp): string => `new RegExp(${quote(value.source)}, ${quote(value.flags)})`;

export const countTransforms = (transform: StringTransformOptions): number =>
    Number(Boolean(transform.trim)) + Number(Boolean(transform.lowercase)) + Number(Boolean(transform.uppercase));
