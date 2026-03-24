import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import StarField from "./components/StarField";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CodeBuilder — AI-Powered Code Generation",
  description:
    "Transform ideas into production-ready code with GPT architecture, prompt engineering, and few-shot learning. Powered by Gemini.",
  keywords: [
    "AI code generator",
    "GPT",
    "code generation",
    "prompt engineering",
    "few-shot learning",
    "Gemini API",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body className="antialiased font-display bg-void text-star">
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
