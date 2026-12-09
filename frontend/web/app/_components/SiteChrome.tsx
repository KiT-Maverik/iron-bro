import { homePageContent } from '../../content/home.content';
import { HeaderAuthControls } from './HeaderAuthControls';
import type { NavigationIdentity } from './navigationState';
import styles from '../page.module.css';

/** Shared visual navigation: both pages reuse the homepage's canonical chrome data. */
export function SiteHeader({ identity = 'anonymous' }: { identity?: NavigationIdentity } = {}) {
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
                <HeaderAuthControls identity={identity} donate={navbar.donate} />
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
                    <nav className={styles.footerLinks} aria-label="Footer navigation">
                        {footer.links.map((link) => (
                            <a href={link.href} key={link.href}>
                                {link.label}
                            </a>
                        ))}
                    </nav>
                    <span className={styles.footerTagline}>{footer.tagline}</span>
                    <nav className={styles.footerSocials} aria-label="Social profiles">
                        {footer.socialLinks.map((link) =>
                            link.href ? (
                                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                                    {link.label}
                                </a>
                            ) : (
                                <span
                                    key={link.label}
                                    className={styles.socialPlaceholder}
                                    title="Coming soon"
                                    aria-label={`${link.label} (coming soon)`}
                                >
                                    {link.label}
                                </span>
                            ),
                        )}
                    </nav>
                </div>
                <div className={styles.footerCopyright}>
                    {footer.copyrightPrefix} {new Date().getFullYear()} {footer.copyrightName}
                </div>
            </div>
        </footer>
    );
}
