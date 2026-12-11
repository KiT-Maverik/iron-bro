export type MetricKind = 'signals' | 'served' | 'weight' | 'rating' | 'score' | 'consensus';

export function MetricIcon({ kind }: { kind: MetricKind }) {
    const common = {
        width: 15,
        height: 15,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        'aria-hidden': true as const,
    };
    switch (kind) {
        case 'signals':
            return (
                <svg {...common}>
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <path d="M9 8h6M9 12h6M9 16h3" />
                </svg>
            );
        case 'served':
            return (
                <svg {...common}>
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                </svg>
            );
        case 'weight':
            return (
                <svg {...common}>
                    <path d="M12 3v18M5 7h14M4 7l-3 6h6L4 7ZM20 7l-3 6h6l-3-6ZM8 21h8" />
                </svg>
            );
        case 'rating':
            return (
                <svg {...common}>
                    <path d="m12 2 3.1 6.3 7 .9-5.1 5 .9 7-5.9-3.2-5.9 3.2.9-7-5.1-5 7-.9Z" />
                </svg>
            );
        case 'consensus':
            return (
                <svg {...common}>
                    <path d="M3 12 8 17 13 12M11 12l4 4 6-7" />
                    <circle cx="12" cy="12" r="10" />
                </svg>
            );
        case 'score':
            return (
                <svg {...common}>
                    <path d="M8 21h8M12 17v4M7 3h10v8a5 5 0 0 1-10 0V3ZM7 6H3v3a4 4 0 0 0 4 4M17 6h4v3a4 4 0 0 1-4 4" />
                </svg>
            );
    }
}

