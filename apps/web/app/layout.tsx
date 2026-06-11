import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shorts OS",
  description: "AI-powered reel automation workspace"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

