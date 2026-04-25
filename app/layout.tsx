import type { Metadata } from "next";
import { Jost, Bodoni_Moda } from "next/font/google";

import "./globals.css";
import { MaterialThemeContextProvider } from "@/lib/material-design/theme-context";

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-bodoni",
});

export const metadata: Metadata = {
  title: "Plan Karo Admin",
  description: "Plan Karo wedding hall booking and event management admin panel for Pakistan."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jost.variable} ${bodoni.variable}`} suppressHydrationWarning>
      <body
        className="antialiased font-sans bg-background text-foreground transition-colors duration-300"
        suppressHydrationWarning
      >
        <MaterialThemeContextProvider>
          {children}
        </MaterialThemeContextProvider>
      </body>
    </html>
  );
}
