type LowerUpper =
    | {
          lowercase?: true;
          uppercase?: never;
      }
    | {
          lowercase?: never;
          uppercase?: true;
      };

/**
 * String transformation options used by the refinement engine.
 *
 * `trim`, `lowercase`, and `uppercase` describe how a string should be
 * transformed before validation or normalization.
 *
 * `lowercase` and `uppercase` are mutually exclusive.
 */
type StringTransformOptions = {
    trim?: boolean;
} & LowerUpper;

/**
 * Defines whether string transformation is used only for validation
 * or is applied to the actual parsed output.
 *
 * `validateAs`
 * - Transforms the value only for validation purposes.
 * - The original input value is preserved in the parsed output.
 * - Exists for cases where validation should use a normalized representation
 *   without modifying the stored / returned value.
 *
 * Example:
 *   input: "  Hello  "
 *   validateAs: { trim: true }
 *
 * Validation sees:
 *   "Hello"
 *
 * Parsed output remains:
 *   "  Hello  "
 *
 * IMPORTANT:
 * `validateAs` may require custom Zod refinements internally.
 * Such refinements are not necessarily introspectable or serializable by
 * schema-generation tooling and may therefore introduce unexpected behavior
 * or limitations in the refinement engine / generated schemas.
 *
 * Prefer `normalize` unless preserving the original input is intentional
 * and required by the domain.
 *
 * `normalize`
 * - Transforms the actual parsed value.
 * - Validation runs against the normalized value.
 * - The normalized value becomes the parsed output and is therefore the value
 *   normally propagated further to persistence or application logic.
 *
 * Example:
 *   input: "  Hello  "
 *   normalize: { trim: true }
 *
 * Parsed output:
 *   "Hello"
 *
 * `validateAs` and `normalize` are mutually exclusive.
 */
type ValidateOrNormalize =
    | {
          validateAs?: StringTransformOptions;
          normalize?: never;
      }
    | {
          validateAs?: never;
          normalize?: StringTransformOptions;
      };

export type StringRefinementOptions = {
    type: 'string';

    minLength?: number;
    maxLength?: number;

    enum?: readonly string[];

    format?: 'email' | 'url';

    regex?: RegExp;
} & ValidateOrNormalize;

export type NumberRefinementOptions = {
    type: 'number';

    min?: number;
    max?: number;
};

type ArrayItemRefinementOptions = StringRefinementOptions | NumberRefinementOptions;

export type ArrayRefinementOptions = {
    type: 'array';

    minItems?: number;
    maxItems?: number;

    noDuplicates?: boolean;

    items?: ArrayItemRefinementOptions;
};

type RefinementOptions = StringRefinementOptions | NumberRefinementOptions | ArrayRefinementOptions;

export type RefinementConfig = Record<string, RefinementOptions>;
