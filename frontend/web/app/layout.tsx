import type { Metadata } from "next";
import { homePageContent } from "../content/home.content";
import { QueryProvider } from "./_components/QueryProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: homePageContent.seo.title,
  description: homePageContent.seo.description,
  openGraph: {
    title: homePageContent.seo.openGraph.title,
    description: homePageContent.seo.openGraph.description,
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><QueryProvider>{children}</QueryProvider></body>
    </html>
  );
}
