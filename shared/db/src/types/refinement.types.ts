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
    /** Closed set: every other value is invalid when enforced by a validator. */
    enum?: readonly string[];
    /** Open set: preferred UI/IDE choices; other strings remain valid. */
    suggestedValues?: readonly string[];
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
    items?: StringRefinementOptions | NumberRefinementOptions | ObjectRefinementOptions;
};

export type BooleanRefinementOptions = { type: 'boolean' };
export type ObjectRefinementOptions = { type: 'object' };

export type RefinementOptions =
    | StringRefinementOptions
    | NumberRefinementOptions
    | ArrayRefinementOptions
    | BooleanRefinementOptions
    | ObjectRefinementOptions;

/** Retains IDE autocomplete for known values while allowing arbitrary strings. */
export type OpenStringChoice<TKnown extends string> = TKnown | (string & {});

export type RefinementConfig = Record<string, RefinementOptions>;
