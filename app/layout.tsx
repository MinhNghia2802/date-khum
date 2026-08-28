import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Date khum?", template: "%s · Date khum?" },
  description: "Lên kèo thật nhanh, giữ lại thật nhiều kỷ niệm cùng hội bạn thân.",
  icons: { icon: "/Date-khum-logo.png", apple: "/Date-khum-logo.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#1C1540",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={inter.variable}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
