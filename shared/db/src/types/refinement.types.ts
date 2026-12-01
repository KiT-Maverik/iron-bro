/** Browser-safe, declarative field constraints. No validation is executed by this type. */
type LowerUpper =
    | { lowercase?: true; uppercase?: never }
    | { lowercase?: never; uppercase?: true };

export type StringTransformOptions = { trim?: boolean } & LowerUpper;

type ValidateOrNormalize =
    | { validateAs?: StringTransformOptions; normalize?: never }
    | { validateAs?: never; normalize?: StringTransformOptions };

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

export type ArrayRefinementOptions = {
    type: 'array';
    minItems?: number;
    maxItems?: number;
    noDuplicates?: boolean;
    items?: StringRefinementOptions | NumberRefinementOptions;
};

export type BooleanRefinementOptions = { type: 'boolean' };
export type ObjectRefinementOptions = { type: 'object' };

export type RefinementOptions =
    | StringRefinementOptions
    | NumberRefinementOptions
    | ArrayRefinementOptions
    | BooleanRefinementOptions
    | ObjectRefinementOptions;

export type RefinementConfig = Record<string, RefinementOptions>;
