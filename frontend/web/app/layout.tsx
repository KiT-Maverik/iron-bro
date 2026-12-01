import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Iron Bro Signals — Context-aware reviews of AI-generated code",
  description:
    "An agent-native, community-powered catalog of AI code review signals across 22 engineering domains. Better questions, real-world feedback, and human-owned decisions.",
  openGraph: {
    title: "Iron Bro Signals",
    description: "AI-generated code deserves better questions.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
