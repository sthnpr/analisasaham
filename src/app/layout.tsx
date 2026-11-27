import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { Navbar } from "@/components/Navbar";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "ANALISA SAHAM // Futuristic AI Quant Terminal",
  description:
    "Platform analisa saham IDX, US Equities & Crypto berbasis AI Multi-Agen dengan desain cyber-quant futuristis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}>
      <body className="cyber-bg min-h-screen font-sans text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
        <AppProvider>
          <div className="relative flex min-h-screen flex-col">
            <Navbar />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
            <footer className="border-t border-cyan-500/10 py-4 text-center font-mono text-[11px] text-slate-500">
              ANALISA SAHAM QUANT v2.0 • MULTI-AGENT TECHNICAL ENGINE • READY FOR VERCEL
            </footer>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
