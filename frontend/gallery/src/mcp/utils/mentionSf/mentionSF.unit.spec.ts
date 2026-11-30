import { describe, expect, it } from '@jest/globals';
import { SF_MASK } from '@mcp/constants';
import { mentionSF } from './mentionSF.utils';

describe('mentionSuffixFile', () => {
    it('returns mask as-is when placeholder is not provided', () => {
        expect(mentionSF(SF_MASK.HOOK)).toBe('*.hook.{ts,tsx}');
    });

    it('returns placeholder-based suffix mention and removes only the leading wildcard', () => {
        expect(mentionSF(SF_MASK.HOOK, 'hookName')).toBe('<hookName>.hook.{ts,tsx}');
        expect(mentionSF(SF_MASK.UNIT_SPEC, 'componentName')).toBe('<componentName>.unit.spec.ts*');
        expect(mentionSF(SF_MASK.STYLES, 'componentName.tsx')).toBe('<componentName.tsx>.styles.ts');
    });
});
