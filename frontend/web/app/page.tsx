import type { Metadata } from 'next';
import { getSiteOrigin } from '../seo/siteOrigin';
import { homeStructuredData, serializeStructuredData } from '../seo/structuredData';
import { homePageContent as content } from '../content/home.content';
import { useCasesContent } from '../content/useCases.content';
import { CopyAgentPromptButton } from './_components/CopyAgentPromptButton';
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
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }} />
            )}
            <SiteHeader />

            <main id={content.hero.id}>
                <section className={styles.hero} aria-labelledby={content.hero.titleId}>
                    <div className={styles.heroHeadline}>
                        <div className={styles.eyebrow}>
                            <span className={styles.greenDot} aria-hidden="true" />
                            {content.hero.eyebrow}
                            <span className={styles.greenDot} aria-hidden="true" />
                        </div>
                        <h1 id={content.hero.titleId}>
                            {content.hero.title.primary} <span>{content.hero.title.accent}</span>
                        </h1>
                    </div>
                    <div className={styles.heroInner}>
                        <div className={styles.heroCopy}>
                            <p className={styles.lead}>{content.hero.lead}</p>
                            <p className={styles.muted}>{content.hero.description}</p>
                            <div className={styles.quickStart} aria-label="How to get started with Iron Bro">
                                <div className={styles.quickStartSteps}>
                                    {content.hero.quickStart.steps.map((step) => (
                                        <span className={styles.quickStartStep} key={step.number}>
                                            <span className={styles.quickStartNumber}>{step.number}</span>
                                            {step.label}
                                        </span>
                                    ))}
                                </div>
                                <p className={styles.quickStartNote}>{content.hero.quickStart.note}</p>
                            </div>
                            <div className={styles.actions}>
                                <CopyAgentPromptButton
                                    action={content.hero.actions.primary}
                                    previewAction={content.hero.actions.secondary}
                                    publicApiBaseUrl={content.agentNative.publicCatalogApi.connection.origin.configuredBaseUrl}
                                />
                            </div>
                            <div className={styles.stats}>
                                {content.hero.stats.map((stat) => (
                                    <div key={stat.label}>
                                        <strong>{stat.value}</strong>
                                        <span>{stat.label}</span>
                                    </div>
                                ))}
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
                                        <span key={step.label}>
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
                                {content.tldr.title.primary}<span>{content.tldr.title.accent}</span>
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
                    className={[styles.section, styles.alternate].join(' ')}
                    id={content.workflow.id}
                    aria-labelledby={content.workflow.titleId}
                >
                    <div className={styles.container}>
                        <div className={styles.headingRow}>
                            <div>
                                <div className={styles.kicker}>{content.workflow.eyebrow}</div>
                                <h2 id={content.workflow.titleId}>
                                    {content.workflow.title.primary}{' '}
                                    <span className={styles.workflowBinary}>{content.workflow.title.accent}</span>
                                </h2>
                            </div>
                            <p>{content.workflow.intro}</p>
                        </div>
                        <div className={styles.steps}>
                            {content.workflow.steps.map((step) => (
                                <article className={styles.step} key={step.index}>
                                    <span>{step.index}</span>
                                    <div className={styles.stepRule} />
                                    <h3>{step.title}</h3>
                                    <p>{step.description}</p>
                                </article>
                            ))}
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
                            {content.useCases.featuredIds.map((id, index) => {
                                const item = useCasesContent.items.find((candidate) => candidate.id === id);
                                if (!item || !('value' in item) || item.requiresPremium) return null;
                                return (
                                    <article className={styles.useCasePreviewCard} key={item.id}>
                                        <span className={styles.useCasePreviewIndex}>{String(index + 1).padStart(2, '0')}</span>
                                        <span className={styles.useCaseTier}>FREE</span>
                                        <h3>{item.title}</h3>
                                        <p className={styles.useCasePreviewHook}>{item.hook}</p>
                                        <p>{item.value}</p>
                                        <a href={`/use-cases#${item.id}`}>
                                            Read this use case <span aria-hidden="true">↗</span>
                                        </a>
                                    </article>
                                );
                            })}
                        </div>
                        <div className={styles.useCasesPreviewAction}>
                            <a href={content.useCases.action.href}>
                                {content.useCases.action.label} <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </section>

                <section
                    className={[styles.section, styles.alternate, styles.pricingSection].join(' ')}
                    id={content.pricing.id}
                    aria-labelledby={content.pricing.titleId}
                >
                    <div className={styles.container}>
                        <div className={styles.kicker}>{content.pricing.eyebrow}</div>
                        <h2 id={content.pricing.titleId}>
                            {content.pricing.title.primary}
                            <br />
                            <span>{content.pricing.title.accent}</span>
                        </h2>
                        <p className={styles.pricingIntro}>{content.pricing.intro}</p>
                        <h3 className={styles.chooseDestiny}>{content.pricing.choose}</h3>
                        <div className={styles.plans}>
                            <article className={styles.freePlan} id={content.pricing.plans.free.id}>
                                <div className={styles.planLabel}>
                                    {content.pricing.plans.free.eyebrow}
                                    <span>{content.pricing.plans.free.badge}</span>
                                </div>
                                <h3>{content.pricing.plans.free.title}</h3>
                                <div className={styles.price}>
                                    {content.pricing.plans.free.price}{' '}
                                    <small>{content.pricing.plans.free.priceNote}</small>
                                </div>
                                <p>{content.pricing.plans.free.description}</p>
                                <ul>
                                    {content.pricing.plans.free.benefits.map((benefit) => (
                                        <li key={benefit}>{benefit}</li>
                                    ))}
                                </ul>
                                <p className={styles.planRequirement}>{content.pricing.plans.free.requirement}</p>
                                <a href={content.pricing.plans.free.action.href}>
                                    {content.pricing.plans.free.action.label} <span aria-hidden="true">↗</span>
                                </a>
                            </article>
                            <article className={styles.paidPlan} id={content.pricing.plans.premium.id}>
                                <div className={styles.planLabel}>
                                    {content.pricing.plans.premium.eyebrow}
                                    <span>{content.pricing.plans.premium.badge}</span>
                                </div>
                                <h3>{content.pricing.plans.premium.title}</h3>
                                <div className={styles.price}>
                                    {content.pricing.plans.premium.price}{' '}
                                    <small>{content.pricing.plans.premium.priceNote}</small>
                                </div>
                                <p>{content.pricing.plans.premium.description}</p>
                                <ul>
                                    {content.pricing.plans.premium.benefits.map((benefit) => (
                                        <li key={benefit}>{benefit}</li>
                                    ))}
                                </ul>
                                <span className={styles.notYet}>{content.pricing.plans.premium.availability}</span>
                            </article>
                        </div>
                    </div>
                </section>

                <section className={styles.premiumLegend} id={content.premiumLegend.id} aria-labelledby={content.premiumLegend.titleId}>
                    <div className={styles.container}>
                        <div className={styles.legendIntroduction}>
                            <div className={styles.kicker}>{content.premiumLegend.eyebrow}</div>
                            <h2 id={content.premiumLegend.titleId}>“{content.premiumLegend.question}”</h2>
                            <p className={styles.legendStage}>{content.premiumLegend.stage}</p>
                            <p className={styles.legendReply}>{content.premiumLegend.reply}</p>
                            <p>{content.premiumLegend.exposition}</p>
                            <h3>{content.premiumLegend.introduction}</h3>
                        </div>

                        <div className={styles.legendCards}>
                            {content.premiumLegend.featuredIds.map((id) => {
                                const item = useCasesContent.items.find((candidate) => candidate.id === id);
                                if (!item || !('legend' in item) || !item.requiresPremium) return null;
                                return (
                                    <article className={styles.legendCard} key={item.id}>
                                        <span className={styles.legendBadge}>PREMIUM USE CASE</span>
                                        <h3>{item.legend.title}</h3>
                                        <p>{item.legend.description}</p>
                                        <a href={`/use-cases#${item.id}`}>
                                            Explore this power <span aria-hidden="true">↗</span>
                                        </a>
                                    </article>
                                );
                            })}
                        </div>

                        <div className={styles.legendEnding}>
                            <p className={styles.legendQuestion}>“{content.premiumLegend.questionAtEnd}”</p>
                            <p className={styles.legendAnswer}>{content.premiumLegend.answer}</p>
                            <p className={styles.legendPunchline}>{content.premiumLegend.punchline}</p>
                            <a className={styles.legendButton} href={content.premiumLegend.action.href}>
                                {content.premiumLegend.action.label} <span aria-hidden="true">↗</span>
                            </a>
                            <p className={styles.legendAvailability}>{content.premiumLegend.action.description}</p>
                        </div>
                    </div>
                </section>

                <section
                    className={styles.section}
                    id={content.philosophy.id}
                    aria-labelledby={content.philosophy.titleId}
                >
                    <div className={styles.container}>
                        <div className={styles.kicker}>{content.philosophy.eyebrow}</div>
                        <h2 id={content.philosophy.titleId}>
                            {content.philosophy.title.primary}
                            <br />
                            <span>{content.philosophy.title.accent}</span>
                        </h2>
                        <p className={styles.intro}>{content.philosophy.intro}</p>
                        <div className={styles.cardGrid}>
                            {content.philosophy.principles.map((principle) => (
                                <article className={styles.principle} key={principle.index}>
                                    <span className={styles.cardMark}>{principle.index}</span>
                                    <h3>{principle.title}</h3>
                                    <p>{principle.description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    className={styles.section}
                    id={content.agentNative.id}
                    aria-labelledby={content.agentNative.titleId}
                >
                    <div className={[styles.container, styles.split].join(' ')}>
                        <div>
                            <div className={styles.kicker}>{content.agentNative.eyebrow}</div>
                            <h2 id={content.agentNative.titleId}>
                                {content.agentNative.title.primary}
                                <br />
                                <span>{content.agentNative.title.accent}</span>
                            </h2>
                            <p className={styles.intro}>{content.agentNative.intro}</p>
                            <p className={styles.muted}>{content.agentNative.description}</p>
                            <p className={styles.availability}>
                                <span aria-hidden="true">●</span> {content.agentNative.integration.availability.message}
                            </p>
                        </div>
                        <div className={styles.tools}>
                            <div className={styles.toolsHeader}>
                                {content.agentNative.interface.heading}
                                <span>● {content.agentNative.interface.protocol}</span>
                            </div>
                            {content.agentNative.interface.tools.map((tool) => (
                                <div className={styles.tool} key={tool.name}>
                                    <code>{tool.name}</code>
                                    <span>{tool.description}</span>
                                </div>
                            ))}
                            <div className={styles.toolsFooter}>{content.agentNative.interface.footer}</div>
                        </div>
                    </div>
                </section>

                <section className={styles.privacy} aria-labelledby={content.privacy.titleId}>
                    <div className={[styles.container, styles.split].join(' ')}>
                        <div>
                            <div className={styles.darkKicker}>{content.privacy.eyebrow}</div>
                            <h2 id={content.privacy.titleId}>
                                {content.privacy.title.primary}
                                <br />
                                <span>{content.privacy.title.accent}</span>
                            </h2>
                        </div>
                        <div>
                            {content.privacy.paragraphs.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))}
                            <a href={content.privacy.action.href}>
                                {content.privacy.action.label} <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
