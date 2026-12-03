import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "SOON LEDGER", template: "%s · SOON LEDGER" },
  description: "Tâches, revues, manquements et décisions de votre équipe, dans un registre traçable.",
  applicationName: "SOON LEDGER",
};

export const viewport: Viewport = { themeColor: "#0B1220" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
