import type { Metadata, Viewport } from "next";
import PwaManager from "@/components/PwaManager";
import "./globals.css";

export const metadata: Metadata = {
  title: "Indian Defence Career Navigator | Source-Cited Entry Guidance",
  description:
    "Independent, offline-capable guidance for NDA, CDS, AFCAT, and Indian Navy SSC officer entries with deterministic rules and citation-gated AI.",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <PwaManager />
        {children}
      </body>
    </html>
  );
}