/** Convert Drizzle Date properties to JSON-safe timestamp strings in API contracts. */
type ConvertDateToString<T> = T extends Date ? string : T;

export type DatabaseAsNetworkPayload<T extends object> = {
    [K in keyof T]: ConvertDateToString<T[K]>;
};
