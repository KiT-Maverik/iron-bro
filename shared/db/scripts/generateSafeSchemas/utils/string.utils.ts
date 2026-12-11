import { emitRegExp, indent } from './formatting.utils';
import type { StringRefinementMetadata, StringTransformOptions } from './types';

export const applyNormalize = (expression: string, transform: StringTransformOptions): string => {
    let result = expression;

    if (transform.trim) {
        result += '.trim()';
    }

    if (transform.lowercase) {
        result += '.toLowerCase()';
    }

    if (transform.uppercase) {
        result += '.toUpperCase()';
    }

    return result;
};

export const emitValidateAsPredicate = (refinement: StringRefinementMetadata): string => {
    const transform = refinement.validateAs ?? {};

    const lines: string[] = ['let candidate = value;'];

    if (transform.trim) {
        lines.push('candidate = candidate.trim();');
    }

    if (transform.lowercase) {
        lines.push('candidate = candidate.toLowerCase();');
    }

    if (transform.uppercase) {
        lines.push('candidate = candidate.toUpperCase();');
    }

    const conditions: string[] = [];

    if (refinement.minLength !== undefined) {
        conditions.push(`candidate.length >= ${refinement.minLength}`);
    }

    if (refinement.maxLength !== undefined) {
        conditions.push(`candidate.length <= ${refinement.maxLength}`);
    }

    if (refinement.enum) {
        conditions.push(`${JSON.stringify(refinement.enum)}.includes(candidate)`);
    }

    if (refinement.regex) {
        conditions.push(`${emitRegExp(refinement.regex)}.test(candidate)`);
    }

    if (refinement.format === 'email') {
        conditions.push('z.email().safeParse(candidate).success');
    }

    if (refinement.format === 'url') {
        conditions.push('z.url().safeParse(candidate).success');
    }

    lines.push(conditions.length > 0 ? `return ${conditions.join(' && ')};` : 'return true;');

    return `((value) => {\n${indent(lines.join('\n'), 4)}\n})`;
};
