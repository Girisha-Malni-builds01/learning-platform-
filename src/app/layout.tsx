import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Iyaara — Autonomous Robotics, Engineered From First Principles",
  description:
    "Open-source robotics learning platform: CAD-grade spatial math, ROS 2 & Gazebo architectures, AMCL localization, and Diffusion Policy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} bg-[#0B0D0E] text-[#F3F4F6] antialiased selection:bg-[#10B981]/25 selection:text-[#22C55E]`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
