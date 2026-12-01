import type { Metadata } from "next";

import { SiteFooter, SiteHeader } from "../../_components/SiteChrome";
import { signalsPageContent } from "../../../content/signals.content";
import { SignalDetail } from "../_components/SignalDetail";
import { validCategory } from "../_utils/categories";
import siteStyles from "../../page.module.css";
import styles from "../signals.module.css";

export const metadata: Metadata = signalsPageContent.detail.seo;

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ category?: string | string[] }>;
};

export default async function SignalPage({ params, searchParams }: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  return (
    <div className={siteStyles.site}>
      <SiteHeader />
      <main className={styles.main}>
        <div className={siteStyles.container}>
          <SignalDetail signalId={id} category={validCategory(query.category)} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
