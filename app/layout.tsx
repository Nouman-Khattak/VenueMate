import type { Metadata } from "next";
import { Jost, Bodoni_Moda } from "next/font/google";

import "./globals.css";

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni",
});

export const metadata: Metadata = {
  title: "VenueMate Admin",
  description: "Wedding hall booking and event management admin panel for Pakistan."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jost.variable} ${bodoni.variable}`}>
      <body className="antialiased font-sans bg-background text-foreground transition-colors duration-300">
        {children}
      </body>
    </html>
  );
}
