import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RegPulse IE",
  description: "DORA operational resilience, control evidence and remediation platform for Irish and European FinTech teams.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const currentUser = await getSessionUser();
  return <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}><body><AppShell currentUser={currentUser}>{children}</AppShell></body></html>;
}