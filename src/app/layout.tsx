import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'AurumTracker - Goldpreis & Silberkurs in Echtzeit',
  description: 'Aktuelle Goldpreise, Silberkurse und Finanzberichte für den deutschen Markt. Live-Charts, Analysen und News zu Edelmetallen.',
  keywords: 'Goldpreis, Goldkurs, Silberpreis, Edelmetalle, Finanznachrichten, Gold Chart',
  authors: [{ name: 'AurumTracker Team' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
