import type { Metadata } from "next";
import { Space_Grotesk, Bodoni_Moda, Inter } from "next/font/google";
import BackToTop from "./components/BackToTop";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-logo",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-heading",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "casadrew*",
  description: "Photography & Culture",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.variable} ${bodoni.variable} ${inter.variable}`}>
        {children}
        <BackToTop />
      </body>
    </html>
  );
}