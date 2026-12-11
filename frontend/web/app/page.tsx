import type { Metadata } from 'next';
import { getSiteOrigin } from '../seo/siteOrigin';
import { homeStructuredData, serializeStructuredData } from '../seo/structuredData';
import { homePageContent as content } from '../content/home.content';
import { landingUseCasesContent } from '../content/landingUseCases.content';
import { CopyAgentPromptButton } from './_components/CopyAgentPromptButton';
import { GreenDot } from './_components/GreenDot';
import { Chip } from './_components/Chip';
import { SiteFooter, SiteHeader } from './_components/SiteChrome';
import styles from './page.module.css';

export const metadata: Metadata = {
    title: content.seo.title,
    description: content.seo.description,
    ...(getSiteOrigin() ? { alternates: { canonical: '/' } } : {}),
    openGraph: {
        title: content.seo.openGraph.title,
        description: content.seo.openGraph.description,
        type: 'website',
        ...(getSiteOrigin() ? { url: '/' } : {}),
    },
    twitter: {
        card: 'summary',
        title: content.seo.openGraph.title,
        description: content.seo.openGraph.description,
    },
};

export default function HomePage() {
    const structuredData = homeStructuredData();
    return (
        <div className={styles.site}>
            {structuredData && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }}
                />
            )}
            <SiteHeader />

            <main id={content.hero.id}>
                <section className={styles.hero} aria-labelledby={content.hero.titleId}>
                    <div className={styles.heroHeadline}>
                        <div className={styles.eyebrow}>
                            <GreenDot />
                            {content.hero.eyebrow}
                            <GreenDot />
                        </div>
                        <h1 id={content.hero.titleId}>
                            {content.hero.title.primary} <span>{content.hero.title.accent}</span>
                        </h1>
                    </div>
                    <div className={styles.heroInner}>
                        <div className={styles.heroCopy}>
                            <p className={styles.muted}>{content.hero.description}</p>
                            <div className={styles.stats}>
                                {content.hero.stats.map((stat) => (
                                    <div key={stat.label}>
                                        <strong>{stat.value}</strong>
                                        <span>{stat.label}</span>
                                    </div>
                                ))}
                            </div>
                            <div className={styles.onboardingPanel} aria-label="Get started with Iron Bro">
                                <ol className={styles.onboardingSteps}>
                                    {content.hero.quickStart.steps.map((step) => (
                                        <li className={styles.onboardingStep} key={step.number}>
                                            <span className={styles.onboardingNumber}>{step.number}</span>
                                            <strong>{step.label}</strong>
                                        </li>
                                    ))}
                                </ol>
                                <div className={styles.onboardingActions}>
                                    <CopyAgentPromptButton
                                        action={content.hero.actions.primary}
                                        previewAction={content.hero.actions.secondary}
                                    />
                                </div>
                                <p className={styles.onboardingDescription}>{content.hero.quickStart.description}</p>
                            </div>
                        </div>

                        <div className={styles.terminal} aria-label={content.hero.preview.ariaLabel}>
                            <div className={styles.terminalHead}>
                                <span className={styles.windowDots} aria-hidden="true">
                                    ● ● ●
                                </span>
                                {content.hero.preview.windowLabel}
                                <small>{content.hero.preview.note}</small>
                            </div>
                            <div className={styles.terminalBody}>
                                <div className={styles.command}>
                                    <span aria-hidden="true">›</span>
                                    {content.hero.preview.invocation.tool}(
                                    <em>{content.hero.preview.invocation.argument}</em>)
                                </div>
                                <div className={styles.terminalCaption}>{content.hero.preview.caption}</div>
                                <div className={styles.example}>
                                    <div className={styles.exampleTags}>
                                        {content.hero.preview.example.tags.map((tag) => (
                                            <span key={tag}>{tag}</span>
                                        ))}
                                    </div>
                                    <strong>{content.hero.preview.example.title}</strong>
                                    <p>{content.hero.preview.example.description}</p>
                                </div>
                                <div className={styles.trail}>
                                    {content.hero.preview.steps.map((step) => (
                                        <span
                                            className={step.symbol === '!' ? styles.trailFinding : undefined}
                                            key={step.label}
                                        >
                                            <span aria-hidden="true">{step.symbol}</span> {step.label}
                                        </span>
                                    ))}
                                </div>
                                <div className={styles.terminalFoot}>
                                    <span aria-hidden="true">▮</span> {content.hero.preview.footer}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className={styles.tldr} id={content.tldr.id} aria-labelledby={content.tldr.titleId}>
                    <div className={styles.tldrInner}>
                        <div className={styles.tldrHeading}>
                            <h2 id={content.tldr.titleId}>
                                {content.tldr.title.primary}
                                <span>{content.tldr.title.accent}</span>
                            </h2>
                            <p>{content.tldr.subtitle}</p>
                        </div>
                        <div className={styles.tldrCards}>
                            {content.tldr.items.map((item) => (
                                <article className={styles.tldrCard} key={item.number}>
                                    <div className={styles.tldrCardHeading}>
                                        <span className={styles.tldrNumber}>{item.number}</span>
                                        <h3>{item.title}</h3>
                                    </div>
                                    <p>{item.description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    className={styles.storySection}
                    id={content.journey.id}
                    aria-labelledby={content.journey.titleId}
                >
                    <div className={styles.container}>
                        <div className={styles.legendIntroduction}>
                            <div className={styles.kicker}>{content.journey.eyebrow}</div>
                            <h2 id={content.journey.titleId}>
                                {content.journey.title.primary} <span>{content.journey.title.accent}</span>
                            </h2>
                            <div className={styles.storyLines}>
                                {content.journey.lines.map((line) => (
                                    <p key={line}>{line}</p>
                                ))}
                            </div>
                            <p className={styles.storyPunchline}>{content.journey.punchline}</p>
                        </div>
                    </div>
                </section>

                <section
                    className={styles.highGroundSection}
                    id={content.highGround.id}
                    aria-labelledby={content.highGround.titleId}
                >
                    <div className={styles.container}>
                        <div className={styles.legendIntroduction}>
                            <div className={styles.kicker}>{content.highGround.eyebrow}</div>
                            <h2 id={content.highGround.titleId}>
                                {content.highGround.title.primary} <span>{content.highGround.title.accent}</span>
                            </h2>
                            <p>{content.highGround.intro}</p>
                        </div>
                        <div className={styles.legendCards}>
                            {content.highGround.featuredIds.map((id) => {
                                const item = landingUseCasesContent.highGroundHighlights.find(
                                    (candidate) => candidate.useCaseId === id,
                                );
                                if (!item) return null;
                                return (
                                    <article
                                        className={`${styles.legendCard} ${id === 'distributed-multi-agent-review' ? styles.flagshipCard : ''}`}
                                        key={item.id}
                                    >
                                        <div className={styles.legendCardHeading}>
                                            <h3>{item.title}</h3>
                                            <Chip tone="premium" className={styles.legendTierChip}>The High Ground</Chip>
                                        </div>
                                        <p>{item.hook}</p>
                                        <p>{item.description}</p>
                                        <p>{item.value}</p>
                                        <a href={`/use-cases#${item.useCaseId}`}>Explore this use case</a>
                                    </article>
                                );
                            })}
                        </div>
                        <div className={styles.legendEnding}>
                            <a className={styles.legendButton} href={content.highGround.action.href}>
                                {content.highGround.action.label} <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </section>

                <section
                    className={styles.useCasesPreview}
                    id={content.useCases.id}
                    aria-labelledby={content.useCases.titleId}
                >
                    <div className={styles.container}>
                        <div className={styles.kicker}>{content.useCases.eyebrow}</div>
                        <h2 id={content.useCases.titleId}>
                            {content.useCases.title.primary}
                            <br />
                            <span>{content.useCases.title.accent}</span>
                        </h2>
                        <p className={styles.useCasesPreviewIntro}>{content.useCases.intro}</p>
                        <div className={styles.useCasesPreviewCards}>
                            {content.useCases.featuredIds.map((id) => {
                                const item = landingUseCasesContent.slopwalkerPreviews.find(
                                    (candidate) => candidate.useCaseId === id,
                                );
                                if (!item) return null;
                                return (
                                    <article className={styles.useCasePreviewCard} key={item.id}>
                                        <h3>
                                            <a href={`/use-cases#${item.useCaseId}`}>{item.title}</a>
                                        </h3>
                                        <p className={styles.useCasePreviewHook}>{item.hook}</p>
                                        <p>{item.value}</p>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
