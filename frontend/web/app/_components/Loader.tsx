import type { ComponentPropsWithoutRef, CSSProperties } from 'react';
import styles from './Loader.module.css';

export type LoaderProps = Omit<ComponentPropsWithoutRef<'svg'>, 'children'> & {
    size?: number | string;
    /** Pause the animation while the indicator is not active. */
    active?: boolean;
};

/** Five-bar activity indicator. Uses currentColor and respects reduced-motion preferences. */
export function Loader({ size = '1.25em', active = true, className, style, ...props }: LoaderProps) {
    const decorative = props['aria-hidden'] === true || props['aria-hidden'] === 'true';
    const dimensions: CSSProperties = { width: size, height: size, ...style };

    return (
        <svg
            viewBox="0 0 135 140"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            data-active={active ? 'true' : 'false'}
            role={decorative ? undefined : 'status'}
            aria-label={decorative ? undefined : 'Loading'}
            {...props}
            className={[styles.loader, className].filter(Boolean).join(' ')}
            style={dimensions}
        >
            {[0, 30, 60, 90, 120].map((x) => (
                <rect key={x} className={styles.bar} x={x} y={0} width={15} height={140} rx={6} />
            ))}
        </svg>
    );
}
