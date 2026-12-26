import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Iyaara — Open-Source Robotics Learning Platform",
  description:
    "Master robotics math, state estimation, SLAM, motion planning, ROS 2, and sim-to-real engineering with interactive problems and hands-on projects.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} bg-[#0B0D0E] text-[#F3F4F6] antialiased selection:bg-[#10B981]/25 selection:text-[#22C55E]`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
