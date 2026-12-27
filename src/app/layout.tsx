import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "katex/dist/katex.min.css";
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
    <html lang="en">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} bg-[#F4F4F0] text-[#0F172A] antialiased selection:bg-[#2563EB]/15 selection:text-[#2563EB]`}
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
