import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "DOdo | Video Editing Business Management & Analytics System",
  description: "Manage your video editing agency, clients, projects, payments, and get AI-powered business analytics. Scale your freelance business with DOdo.",
  keywords: "video editing, business management, CRM, SaaS, freelance editor, video production, analytics, dashboard, Gemini AI",
  authors: [{ name: "DOdo Studio" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="font-sans antialiased text-foreground bg-background min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
