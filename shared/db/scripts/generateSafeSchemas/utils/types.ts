export type UnknownRecord = Record<PropertyKey, unknown>;

export type StringTransformOptions = {
    trim?: boolean;
    lowercase?: true;
    uppercase?: true;
};

export type StringRefinementMetadata = {
    type: 'string';
    minLength?: number;
    maxLength?: number;
    enum?: readonly string[];
    format?: 'email' | 'url';
    regex?: RegExp;
    validateAs?: StringTransformOptions;
};

export type ArtRefinementMetadata =
    | {
          kind: 'normalize';
          transform: StringTransformOptions;
      }
    | {
          kind: 'validateAs';
          refinement: StringRefinementMetadata;
      }
    | {
          kind: 'noDuplicates';
          refinement: {
              type: 'array';
              noDuplicates?: boolean;
          };
      };

export type SchemaMetadata = {
    artRefinement?: ArtRefinementMetadata;
};

export type EmitSchema = (schema: unknown, metadataOverride?: SchemaMetadata) => string;
