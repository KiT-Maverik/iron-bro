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
                <a className={styles.donateNav} href={navbar.donate.href}>
                    {navbar.donate.label}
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
                <div className={styles.footerEnd}>
                    <span>
                        {footer.copyrightPrefix} {new Date().getFullYear()} {footer.copyrightName}
                    </span>
                    <span className={styles.footerTagline}>{footer.tagline}</span>
                    <nav className={styles.footerLinks} aria-label="Footer navigation">
                        {footer.links.map((link) => (
                            <a href={link.href} key={link.href}>
                                {link.label}
                            </a>
                        ))}
                        <a href={footer.backToTop.href}>
                            {footer.backToTop.label} <span aria-hidden="true">↑</span>
                        </a>
                    </nav>
                </div>
            </div>
        </footer>
    );
}
