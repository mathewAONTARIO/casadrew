import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Massymilliano",
  description: "Give me GTA nau",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}