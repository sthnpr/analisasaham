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
    { href: "/", label: "HOME", icon: Terminal },
    { href: "/analyze", label: lang === "id" ? "ANALISA AI" : "AI ANALYZER", icon: Cpu },
    { href: "/positions", label: lang === "id" ? `POSISI (${positions.length})` : `POSITIONS (${positions.length})`, icon: Layers },
    { href: "/history", label: lang === "id" ? "RIWAYAT" : "HISTORY", icon: History },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#04060e]/65 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/10">
            <Activity className="h-4 w-4 text-[#00ff9d] group-hover:scale-110 transition" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-[0.18em] text-white">
              ANALISA<span className="text-[#00ff9d]">SAHAM</span>
            </span>
            <span className="hidden sm:inline-block rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-[#00ff9d]">
              LIVE
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-wider transition whitespace-nowrap ${
                  active
                    ? "bg-white/10 text-white border border-white/20"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-[#00ff9d]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="BBCA.JK, NVDA..."
              className="w-44 rounded-full border border-white/10 bg-black/50 py-1.5 pl-8 pr-3 text-xs font-mono text-white placeholder:text-slate-500 focus:border-[#00ff9d] focus:outline-none"
            />
          </form>

          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-mono text-slate-200 hover:border-[#00ff9d]/50 transition"
          >
            <Globe className="h-3 w-3 text-[#00ff9d]" />
            {lang.toUpperCase()}
          </button>
        </div>
      </div>
    </header>
  );
}
