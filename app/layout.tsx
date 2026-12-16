import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ShopShell } from "./_components/ShopShell";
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
  title: "Coffee Shop",
  description: "Real-time coffee shop order and inventory counter",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ShopShell>{children}</ShopShell>
      </body>
    </html>
  );
}
