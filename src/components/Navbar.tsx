"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Activity, Cpu, Globe, History, Layers, Search, Terminal } from "lucide-react";
import { useAppStore } from "@/lib/store";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, toggleLang, positions } = useAppStore();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = query.trim().toUpperCase();
    if (!sym) return;
    setQuery("");
    router.push(`/analyze?symbol=${encodeURIComponent(sym)}`);
  };

  const navItems = [
    {
      href: "/",
      label: lang === "id" ? "Terminal" : "Terminal",
      icon: Terminal,
    },
    {
      href: "/analyze",
      label: lang === "id" ? "Analisa AI" : "AI Analyzer",
      icon: Cpu,
    },
    {
      href: "/positions",
      label: lang === "id" ? `Posisi (${positions.length})` : `Positions (${positions.length})`,
      icon: Layers,
    },
    {
      href: "/history",
      label: lang === "id" ? "Riwayat" : "History",
      icon: History,
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-cyan-500/15 bg-[#04060e]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/10 shadow-[0_0_20px_rgba(0,240,255,0.2)]">
            <Activity className="h-5 w-5 text-[#00f0ff] group-hover:scale-110 transition" />
            <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00ff9d] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00ff9d]" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wider text-white">
                ANALISA<span className="text-[#00f0ff]">SAHAM</span>
              </span>
              <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-[#00f0ff] border border-cyan-400/30">
                QUANT v2.0
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              {lang === "id" ? "Sistem Intelijen Pasar Multi-Agen" : "Multi-Agent Market Intelligence"}
            </p>
          </div>
        </Link>

        {/* Nav Links */}
        <nav className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                  active
                    ? "bg-cyan-500/15 text-[#00f0ff] border border-cyan-400/35 shadow-[0_0_16px_rgba(0,240,255,0.15)]"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Quick Search + Lang Toggle */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === "id" ? "Cari ticker (BBCA.JK, NVDA)..." : "Jump ticker (BBCA.JK, NVDA)..."}
              className="w-52 rounded-lg border border-cyan-500/20 bg-slate-950/75 py-1.5 pl-8 pr-3 text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:border-[#00f0ff] focus:outline-none"
            />
          </form>

          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/10 px-2.5 py-1.5 text-xs font-mono text-violet-200 hover:border-violet-400/60 transition"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5 text-violet-300" />
            {lang.toUpperCase()}
          </button>
        </div>
      </div>
    </header>
  );
}
