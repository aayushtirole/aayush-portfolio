import type { Metadata } from "next";
import { Poppins, Bowlby_One_SC } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700", "900"],
  display: "swap",
});

const bowlbyOneSC = Bowlby_One_SC({
  variable: "--font-bowlby",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://editing-portfolio2-0.vercel.app"),
  title: "Aayush Tirole — Motion Designer & Video Editor",
  description:
    "Portfolio of Aayush Tirole — 3+ years of video editing and motion design across long-form, short-form, podcasts, music videos, and AI-generated content.",
  keywords: [
    "Aayush Tirole",
    "Motion Designer",
    "Motion Graphics",
    "Kinetic Typography",
    "Visual Rhythm",
    "After Effects",
    "Adobe Illustrator",
    "Premiere Pro",
    "NxtWave",
  ],
  authors: [{ name: "Aayush Tirole" }],
  openGraph: {
    title: "Aayush Tirole — Motion Designer & Video Editor",
    description:
      "3+ years of editing, motion graphics, podcast, short-form, and AI-driven visual storytelling.",
    url: "https://editing-portfolio2-0.vercel.app",
    siteName: "Aayush Tirole Portfolio",
    images: [
      {
        url: "/images/aayush.webp",
        width: 1200,
        height: 630,
        alt: "Aayush Tirole",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aayush Tirole — Motion Designer & Video Editor",
    description:
      "Video editor and motion designer specializing in post-production, motion graphics, short-form content, and AI workflows.",
    images: ["/images/aayush.webp"],
  },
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
    <html lang="en" className="scroll-smooth">
      <body
        className={`${poppins.variable} ${bowlbyOneSC.variable} font-sans antialiased bg-black text-white selection:bg-yellow selection:text-black`}
        style={{ fontFamily: "var(--font-poppins), sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
