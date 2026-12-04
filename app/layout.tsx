import type { Metadata } from "next";
import { Space_Grotesk, Bodoni_Moda, Inter } from "next/font/google";
import BackToTop from "./components/BackToTop";
import MusicPlayer from "./components/MusicPlayer";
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
  metadataBase: new URL("https://casadrew.ca"),
  title: "casadrew*",
  description: "Photography & Culture",
  openGraph: {
    title: "casadrew*",
    description: "Photography & Culture",
    url: "https://casadrew.ca",
    type: "website",
    images: [
      {
        url: "/images/link-preview.jpg",
        alt: "casadrew*",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "casadrew*",
    description: "Photography & Culture",
    images: ["/images/link-preview.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${bodoni.variable} ${inter.variable}`}
      >
        {children}
        <BackToTop />
        <MusicPlayer />
      </body>
    </html>
  );
}