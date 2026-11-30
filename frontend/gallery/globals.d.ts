declare global {
    // Minimal augmentation so jsdom-style tests resolve localStorage/matchMedia
    // without additional environment configuration.
    interface Window {
        localStorage?: Storage;
    }
}

export {};
