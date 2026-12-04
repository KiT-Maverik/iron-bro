import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

export const newPublicationSeeds = [
    {
        slug: 'react-reference-component-error-boundaries',
        type: 'article',
        title: 'React — Component: Catching rendering errors with an Error Boundary',
        url: 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary',
    },
    {
        slug: 'nextjs-docs-app-error-handling',
        type: 'article',
        title: 'Next.js — Error Handling',
        url: 'https://nextjs.org/docs/app/getting-started/error-handling',
    },
    {
        slug: 'mdn-learn-responsive-web-design',
        type: 'article',
        title: 'MDN — Responsive web design',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design',
    },
    {
        slug: 'mdn-css-custom-properties',
        type: 'article',
        title: 'MDN — Using CSS custom properties',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties',
    },
    {
        slug: 'mozilla-css-style-guidelines',
        type: 'article',
        title: 'Mozilla Firefox — CSS Guidelines',
        url: 'https://firefox-source-docs.mozilla.org/code-quality/coding-style/css_guidelines.html',
    },
    {
        slug: 'mdn-css-length-units',
        type: 'article',
        title: 'MDN — CSS length units',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length',
    },
    {
        slug: 'w3c-wcag22-reflow-understanding',
        type: 'article',
        title: 'W3C WAI — Understanding WCAG 2.2 Reflow (1.4.10)',
        url: 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html',
    },
    {
        slug: 'mdn-css-font-size',
        type: 'article',
        title: 'MDN — font-size CSS property',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-size',
    },
    {
        slug: 'w3c-wcag22-resize-text-understanding',
        type: 'article',
        title: 'W3C WAI — Understanding WCAG 2.2 Resize Text (1.4.4)',
        url: 'https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html',
    },
    {
        slug: 'mdn-css-overflow-wrap',
        type: 'article',
        title: 'MDN — overflow-wrap CSS property',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-wrap',
    },
    {
        slug: 'mdn-css-wrapping-breaking-text',
        type: 'article',
        title: 'MDN — Wrapping and breaking text',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Text/Wrapping_breaking_text',
    },
    {
        slug: 'mdn-css-text-overflow',
        type: 'article',
        title: 'MDN — text-overflow CSS property',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-overflow',
    },
] as const satisfies readonly PublicationSeed[];
