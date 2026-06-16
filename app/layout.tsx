import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Toaster } from "sonner";

// Design Read (per tasteskill-v2 / design-taste-frontend):
// Reading this as: couple co-creation travel workshop for two relaxed (not rushing) travelers, calm editorial + crafted premium notebook vibe inspired by personal Central Asia Folio, leaning toward Tailwind v4 + motion/react + modular physical-feel components, restrained lapis/gold tile accent, generous whitespace, drag-to-assemble interactions for the "拼" metaphor. Dials: VARIANCE 7 / MOTION 6-7 / DENSITY 3-4. Chinese-primary, actionable booking focus, map + timeline synced. No AI slop, strict pre-flight.

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "乌兹别克斯坦 · 两个人拼搭行程 | 8.16-8.25 2026",
  description: "为我和女朋友设计的模块化行程拼搭网站。固定交通住宿骨架，随意加吃、玩、观鸟模块。直观地图、交通、地点、美食、住宿。降低启动门槛，一起动手拼出属于两个人的不赶时间之旅。部署于 Vercel。",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f8f5eb] text-[#1f1a14]">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
