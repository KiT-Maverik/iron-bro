import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Iron Bro",
  description: "Iron Bro — reusable engineering signals for humans and AI agents.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
