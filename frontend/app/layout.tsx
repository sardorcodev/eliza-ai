// app/layout.tsx
// Root layout — applies global dark theme, fonts, and metadata.
// The sidebar + chat panel are rendered in page.tsx and composed here.

import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ELIZA — DOCTOR Script Chatbot",
  description:
    "A modern web interface for the 1966 ELIZA chatbot created by Joseph Weizenbaum at MIT.",
  keywords: ["ELIZA", "chatbot", "AI", "Weizenbaum", "DOCTOR script"],
  authors: [{ name: "ELIZA Web" }],
};

export const viewport: Viewport = {
  themeColor: "#0d0d0d",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-[#0d0d0d] text-gray-100 min-h-screen overflow-y-auto`}>
        {children}
      </body>
    </html>
  );
}
