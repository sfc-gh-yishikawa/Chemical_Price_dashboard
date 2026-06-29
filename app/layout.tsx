import type { Metadata } from "next";
import "./globals.css";
import { APP_TITLE } from "@/lib/constants";

export const metadata: Metadata = {
  title: APP_TITLE,
  description: "化学品価格最適化ダッシュボード - Snowflake App Runtime",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
