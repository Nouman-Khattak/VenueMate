import type { Metadata } from "next";
import { Karla, Playfair_Display_SC } from "next/font/google";

import "./globals.css";

const karla = Karla({
  subsets: ["latin"],
  variable: "--font-karla",
});

const playfair = Playfair_Display_SC({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-playfair",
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
    <html lang="en" className={`${karla.variable} ${playfair.variable}`}>
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
