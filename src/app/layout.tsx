import type { Metadata } from "next";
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
  description: 'Aktuelle Goldpreise, Silberkurse và Finanzberichte dành cho thị trường Đức. Live-Charts, Analysen và News zu Edelmetallen.',
  keywords: 'Goldpreis, Goldkurs, Silberpreis, Edelmetalle, Finanznachrichten, Gold Chart',
  authors: [{ name: 'AurumTracker Team' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
