import styles from "./page.module.css";

const principles = [
  {
    index: "01 / ?",
    title: "A signal, not a sentence.",
    description: "An anti-pattern sounds categorical. A signal asks the agent to examine the risk, the evidence, and legitimate project-specific exceptions before recommending a change.",
  },
  {
    index: "02 / ≠",
    title: "A catalog, not a creed.",
    description: "Static instructions reflect an author's judgment. Iron Bro is designed to learn from what real agents investigate and what repository owners actually decide.",
  },
  {
    index: "03 / ↗",
    title: "Evidence that compounds.",
    description: "Actual checks, false positives, confirmed findings, and accepted exceptions can help us assess a signal's usefulness rather than treating opinion as proof.",
  },
];

const steps = [
  ["01", "Get a focused batch", "Your agent requests up to 10 signals for one domain, using the project's technologies and architecture to refine relevance."],
  ["02", "Investigate the code", "It examines the implementation, tests, and legitimate exceptions. A pattern match alone is never a confirmed defect."],
  ["03", "Ask the owner", "A person reviews the evidence and decides whether the finding matters or the implementation is an acceptable trade-off."],
  ["04", "Contribute feedback", "With permission, report what was learned—or explicitly withhold the information. Future reviews can become more useful."],
];

const tools = [
  ["get_signals", "Retrieve focused Free batches"],
  ["get_signals_premium", "Retrieve without the report gate"],
  ["report", "Share outcomes—or withhold them"],
  ["add_signal", "Suggest a new signal for moderation"],
];

const questions = [
  ["Why signals, not anti-patterns?", "An anti-pattern is a categorical judgment. A signal is an invitation to investigate. The same code may be a genuine mistake in one repository and an intentional, documented decision in another. The agent should ask, show evidence, and let the owner decide—not refactor automatically."],
  ["Why a catalog of signals instead of a skill?", "A fixed set of instructions reflects its author's assumptions. Iron Bro aims to connect each signal to measurable outcomes: whether agents checked it, whether it identified something real, and what the repository owner concluded. The evidence grows through actual usage; we do not claim every signal is already independently validated."],
  ["What does agent-native mean?", "Iron Bro is designed for use inside coding agents through MCP, with a compact interface for fetching context-relevant signal batches, reporting outcomes, and proposing new signals. The website is the human-facing explanation. Authenticated production MCP access is still under development."],
  ["Is Iron Bro free? Why pay?", "The core workflow is intended to be free. Premium is planned for people who want to support the project, say thanks, or use additional batches without the Free reporting gate. No paid checkout or price is available yet."],
  ["Do I have to submit a report?", "On Free, one delivered batch requires one completed report before the next Free batch. Partial submissions can accumulate toward completion. Premium reporting is optional. Your agent must ask for your permission before sending information."],
  ["What if I do not want to share certain fields?", "Every field can be explicitly marked as withheld: individual results, project technology details, and company information. There is no need to send source code, private paths, credentials, or internal logs."],
  ["Can I withhold absolutely everything?", "Yes. A fully withheld report is valid and unlocks the next Free batch after every issued signal and required context field has been explicitly withheld, with your permission. It does not pretend a check happened, and it is not an empty report. We ask you not to make this the default if you can share non-sensitive outcomes, because community feedback is what makes the catalog useful."],
  ["Why do you collect review data?", "To understand which signals are relevant, which trigger false positives, and where exceptions matter. Aggregate real-world evidence should improve our recommendations over time. Reports may be associated with authenticated requests, so we do not promise anonymity or send data without consent."],
];

export default function HomePage() {
  return (
    <div className={styles.site}>
      <header className={styles.header}>
        <nav className={styles.nav} aria-label="Main navigation">
          <a className={styles.brand} href="#top" aria-label="Iron Bro Signals home"><span className={styles.mark}>ib_</span> IRON BRO <span className={styles.brandMuted}>/ SIGNALS</span></a>
          <div className={styles.navLinks}>
            <a href="#why">The idea</a><a href="#how">How it works</a><a href="#pricing">Plans</a><a href="#faq">FAQ</a>
          </div>
          <a className={styles.github} href="https://github.com/KiT-Maverik/iron-bro" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </nav>
      </header>

      <main id="top">
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <div className={styles.eyebrow}><span className={styles.greenDot} /> AI CODE SLOP / AGENT-NATIVE REVIEW SIGNALS</div>
              <h1 id="hero-title">Iron Bro<br /><span>Signals.</span></h1>
              <p className={styles.lead}>AI-generated code deserves better questions.</p>
              <p className={styles.muted}>A community-powered catalog of engineering signals for reviewing AI-generated code. Not rigid rules. Not automatic verdicts. Context-aware questions informed by real-world feedback.</p>
              <div className={styles.actions}><a className={styles.primary} href="#how">Explore the workflow <span>↗</span></a><a className={styles.secondary} href="#why">Why signals? →</a></div>
              <div className={styles.stats}>
                <div><strong>22</strong><span>engineering domains</span></div>
                <div><strong>10</strong><span>signals max. per batch</span></div>
                <div><strong>MCP</strong><span>built for coding agents</span></div>
              </div>
            </div>
            <div className={styles.terminal} aria-label="Illustrative agent review example">
              <div className={styles.terminalHead}><span className={styles.windowDots}>● ● ●</span> agent / review-session <small>ILLUSTRATION</small></div>
              <div className={styles.terminalBody}>
                <div className={styles.command}><span>›</span> get_signals(<em>category: "testing"</em>)</div>
                <div className={styles.terminalCaption}>01 / CONTEXT-AWARE SIGNAL</div>
                <div className={styles.example}>
                  <div className={styles.exampleTags}><span>REVIEW HINT</span><span>TESTING</span></div>
                  <strong>Are your tests protecting behavior—or just implementation?</strong>
                  <p>Investigate brittle assertions and incidental details. Confirm what your project actually needs to guarantee.</p>
                </div>
                <div className={styles.trail}><span>✓ &nbsp; Inspect code and exceptions</span><span>✓ &nbsp; Present evidence to owner</span><span>○ &nbsp; Report outcome (or withhold)</span></div>
                <div className={styles.terminalFoot}>▮ &nbsp; A signal is a question, not a verdict.</div>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.motto}><span>CONTEXT OVER DOGMA</span><i>✳</i><span>EVIDENCE OVER OPINION</span><i>✳</i><span>HUMANS OWN THE DECISION</span></div>

        <section className={styles.section} id="why" aria-labelledby="why-title">
          <div className={styles.container}>
            <div className={styles.kicker}>01 / THE PHILOSOPHY</div><h2 id="why-title">Less dogma.<br /><span>More signal.</span></h2>
            <p className={styles.intro}>Not every suspicious pattern is a bug. Not every best practice is best for your repository.</p>
            <div className={styles.cardGrid}>{principles.map((item) => <article className={styles.principle} key={item.index}><span className={styles.cardMark}>{item.index}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
          </div>
        </section>

        <section className={[styles.section, styles.alternate].join(" ")} id="how" aria-labelledby="how-title">
          <div className={styles.container}>
            <div className={styles.headingRow}><div><div className={styles.kicker}>02 / THE WORKFLOW</div><h2 id="how-title">A review loop<br /><span>that learns.</span></h2></div><p>Focus the agent's attention. Investigate the evidence. Keep the verdict with the person who owns the project.</p></div>
            <div className={styles.steps}>{steps.map(([number, title, description]) => <article className={styles.step} key={number}><span>{number}</span><div className={styles.stepRule} /><h3>{title}</h3><p>{description}</p></article>)}</div>
          </div>
        </section>

        <section className={styles.section} id="agent-native" aria-labelledby="agent-title">
          <div className={[styles.container, styles.split].join(" ")}>
            <div><div className={styles.kicker}>03 / AGENT-NATIVE BY DESIGN</div><h2 id="agent-title">Built for the<br /><span>way agents work.</span></h2>
              <p className={styles.intro}>The website explains the idea. The actual review workflow belongs inside your coding agent, through the Model Context Protocol.</p>
              <p className={styles.muted}>Compact structured tools and context-specific batches help agents spend less attention on the catalog and more on the code itself.</p>
              <p className={styles.availability}>● &nbsp; MCP integration is under development. Authenticated production access is not yet available.</p>
            </div>
            <div className={styles.tools}><div className={styles.toolsHeader}>TOOL INTERFACE <span>● MCP</span></div>{tools.map(([name, description]) => <div className={styles.tool} key={name}><code>{name}</code><span>{description}</span></div>)}<div className={styles.toolsFooter}>Human-owned decisions · No automatic refactors</div></div>
          </div>
        </section>

        <section className={[styles.section, styles.alternate].join(" ")} id="pricing" aria-labelledby="pricing-title">
          <div className={styles.container}><div className={styles.kicker}>04 / THE COMMUNITY MODEL</div><h2 id="pricing-title">Free to start.<br /><span>Better together.</span></h2><p className={styles.intro}>A catalog becomes more useful when real people share honest outcomes. Help it grow by contributing feedback—or support it financially if you choose.</p>
            <div className={styles.plans}>
              <article className={styles.freePlan}><div className={styles.planLabel}>THE DEFAULT <span>COMMUNITY</span></div><h3>Free</h3><div className={styles.price}>$0 <small>/ core access</small></div><p>The core signal workflow with a small give-back to the community.</p><ul><li>Context-relevant signal batches</li><li>Agent-native MCP workflow</li><li>One completed report before another Free batch</li><li>Explicitly withhold any or every report field</li></ul><a href="#faq">Understand reporting ↗</a></article>
              <article className={styles.paidPlan}><div className={styles.planLabel}>OPTIONAL SUPPORT <span>PLANNED</span></div><h3>Premium</h3><div className={styles.price}>Support <small>/ pricing to come</small></div><p>For people who want to say thanks, support the work, or skip the reporting requirement.</p><ul><li>Everything in Free</li><li>No reporting gate between batches</li><li>Reports always optional</li><li>Support ongoing development</li></ul><span className={styles.notYet}>Paid subscriptions aren't open yet</span></article>
            </div>
          </div>
        </section>

        <section className={styles.privacy} aria-labelledby="privacy-title">
          <div className={[styles.container, styles.split].join(" ")}><div><div className={styles.darkKicker}>PRIVACY IS A VALID ANSWER</div><h2 id="privacy-title">You can always<br /><span>say “withheld.”</span></h2></div><div><p>Every report field can be explicitly withheld—even all of them. A fully withheld report unlocks the next Free batch without falsely claiming that a check occurred.</p><p>We ask for truthful, non-sensitive feedback when you're comfortable sharing it. Source code, secrets, and private logs are not required. Sending information requires your permission.</p><a href="#faq">Read the privacy FAQ ↗</a></div></div>
        </section>

        <section className={styles.section} id="faq" aria-labelledby="faq-title">
          <div className={[styles.container, styles.faqLayout].join(" ")}><div><div className={styles.kicker}>05 / THE DETAILS</div><h2 id="faq-title">Questions<br /><span>worth asking.</span></h2><p className={styles.intro}>Including the uncomfortable ones. Here's how the system is intended to work.</p></div>
            <div className={styles.faqList}>{questions.map(([question, answer], index) => <details className={styles.faqItem} key={question}><summary><span className={styles.faqIndex}>{String(index + 1).padStart(2, "0")}</span>{question}<span className={styles.plus} aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}><div className={styles.container}><div className={styles.footerMain}><div><strong>IRON BRO <span>/ SIGNALS</span></strong><p>Better questions. Better code. Better evidence.</p></div><a href="https://github.com/KiT-Maverik/iron-bro" target="_blank" rel="noopener noreferrer">GitHub repository ↗</a></div><div className={styles.footerEnd}><span>© {new Date().getFullYear()} Iron Bro</span><span>Signals prompt investigation—not automatic changes.</span><a href="#top">Back to top ↑</a></div></div></footer>
    </div>
  );
}
