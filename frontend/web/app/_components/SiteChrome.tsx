import { homePageContent } from '../../content/home.content';
import styles from '../page.module.css';

/** Shared visual navigation: both pages reuse the homepage's canonical chrome data. */
export function SiteHeader() {
    const { navbar } = homePageContent;

    return (
        <header className={styles.header}>
            <nav className={styles.nav} aria-label={navbar.ariaLabel}>
                <a className={styles.brand} href={navbar.brand.href} aria-label={navbar.brand.ariaLabel}>
                    <span className={styles.mark}>{navbar.brand.mark}</span>
                    {navbar.brand.name}
                    <span className={styles.brandMuted}>{navbar.brand.suffix}</span>
                </a>
                <div className={styles.navLinks}>
                    {navbar.links.map((link) => (
                        <a href={link.href} key={link.href}>
                            {link.label}
                        </a>
                    ))}
                </div>
                <a className={styles.github} href={navbar.github.href} target="_blank" rel="noopener noreferrer">
                    {navbar.github.label} <span aria-hidden="true">↗</span>
                </a>
            </nav>
        </header>
    );
}

export function SiteFooter() {
    const { footer } = homePageContent;

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.footerMain}>
                    <div>
                        <strong>
                            {footer.brand.name} <span>{footer.brand.suffix}</span>
                        </strong>
                        <p>{footer.tagline}</p>
                    </div>
                    <a href={footer.github.href} target="_blank" rel="noopener noreferrer">
                        {footer.github.label} <span aria-hidden="true">↗</span>
                    </a>
                </div>
                <div className={styles.footerEnd}>
                    <span>
                        {footer.copyrightPrefix} {new Date().getFullYear()} {footer.copyrightName}
                    </span>
                    <span>{footer.disclaimer}</span>
                    <a href={footer.backToTop.href}>
                        {footer.backToTop.label} <span aria-hidden="true">↑</span>
                    </a>
                </div>
            </div>
        </footer>
    );
}
