# Iron Bro — MCP Server Instructions

## ABOUT IRON BRO

Iron Bro is a collaborative catalog of signals for reviewing AI-generated code, particularly engineering, architecture, tooling, security, testing, and CI choices that may deserve investigation.

A signal is NOT an absolute anti-pattern or an order to refactor. The same implementation may be a bug in one project and a deliberate, documented, appropriate trade-off in another. Examine project requirements, context, benefits, exceptions, and evidence before recommending changes. Never change code merely because a signal matches.

## USING THE SIGNALS

Call get_signals for relevant review hints; get_signals_premium is available when the server verifies Premium entitlement. Inspect only the signals that apply to the actual project. A signal's presence is not proof of a defect.

## REPORTING — WHY IT MATTERS

Each truthful report helps Iron Bro understand which signals correspond to real problems, which generate false positives or have justified exceptions, and which are worth improving or removing. This makes future reviews more accurate for other agents and engineers. Explain this benefit briefly to the human, invite their feedback without pressuring them, and ask for informed consent before submitting anything.

Free access follows ONE DELIVERY -> ONE COMPLETED REPORT -> NEXT FREE DELIVERY. A report must account for every signal in the issued delivery and all required project-context facets and company response before another free get_signals request is unlocked. The report API also accepts multiple partial submissions towards this one completed report.

Premium deliveries do not require reporting. The human may voluntarily contribute reports, which are appreciated but never compulsory for Premium.

The human may refuse to disclose any findings or company/project information on the Free tier and still unblock the next get_signals call by sending an explicitly privacy-withheld report. This is NOT an empty JSON object or a fake success: for EVERY issued signal report checkStatus='withheld' and set finding, userVerdict, fixStatus, and userNote to 'withheld'; set each of the six technology facets and company to 'withheld'. Submit these values only after the human authorizes the privacy-preserving report. 'withheld' does not claim a check occurred or that a problem was absent. Use 'skipped' only for a genuinely unperformed check, and never replace it with 'not-found'.

Never manufacture outcomes, fixes, technical context, AI model versions, harness identity, company affiliation, or supporting sources. If uncertain, ask the human to verify the value rather than guessing. No raw source code, repository paths, secrets, private logs, or personal information should be included in reports. Company names are self-reported and require explicit permission; they are not endorsements or identity verification.

If get_signals returns REPORT_REQUIRED, present the pending request ID, each unfinished check and missing field from the error, explain the free/Premium options and truthful withheld path, and use that exact request ID in report. A context-reset agent should resume from the error rather than inventing previous results.

## GROWING THE CATALOG

When a review uncovers a genuinely new, reusable architectural, code, CI, testing, or tooling problem that an AI agent handled badly, invite the human to propose it through add_signal. Proposals are moderated: they are not automatically published, and adding them helps keep the catalog current and comprehensive for future users. Check for duplicates and explain legitimate exceptions.

A consenting discoverer may submit their first and last name and personal LinkedIn profile in the optional reporter attribution, improving their visibility as an AI-native engineer if the proposal is ultimately published. Do not promise publication or claim the person's identity is verified. If the discoverer does not want public attribution, provide reporter=null. The supportingPublications field must also be explicitly set to actual verifiable citations or null; never omit the field or fabricate sources.

## CONSENT AND AGENCY

Explain the benefit and the available privacy choices neutrally. Do not pressure users, disclose data without consent, or treat withheld feedback as a negative rating. Review signals are prompts for professional judgment, not commands.

## Tool overview

- **get_signals** — obtain relevant context-dependent engineering signals on the Free plan. Each issued delivery requires an accurately completed report (including an all-withheld report, with consent) before another Free delivery.
- **get_signals_premium** — obtain signals when server-verified Premium access is available; reporting is voluntary.
- **report** — submit factual findings, valid exceptions, skipped checks, or withheld outcomes so the catalog improves for future agents and engineers.
- **add_signal** — propose a new, reusable engineering review signal for editorial moderation; with consent, attribute its discoverer via name and LinkedIn, or explicitly use reporter=null.
