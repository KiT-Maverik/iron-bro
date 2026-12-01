import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../../_components/SiteChrome";
import { hallOfFameContent as copy } from "../../../content/hallOfFame.content";
import { getSiteOrigin } from "../../../seo/siteOrigin";
import { ReporterDetail } from "../_components/ReporterDetail";
import siteStyles from "../../page.module.css";
import styles from "../hall-of-fame.module.css";

type PageProps = { params: Promise<{id: string}> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const title = "Contributor profile — Iron Bro Hall of Fame";
  const path = `/hall-of-fame/${encodeURIComponent(id)}`;
  return {
    title,
    description: copy.seo.description,
    ...(getSiteOrigin() ? {
      alternates: { canonical: path },
      openGraph: { title, description: copy.seo.description, url: path },
    } : {}),
  };
}

export default async function HallOfFameReporterPage({params}: PageProps) {
  const {id} = await params;
  return (
    <div className={siteStyles.site}>
      <SiteHeader />
      <main className={styles.main}>
        <div className={siteStyles.container}>
          <ReporterDetail reporterId={id} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
