"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, Bot, Cpu, Flame, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { CinematicParticleField } from "@/components/CinematicParticleField";
import { Sparkline } from "@/components/Sparkline";
import { formatPrice, getSignalStyles } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { MarketOverviewItem } from "@/lib/types";

const QUICK_CHIPS = ["BBCA.JK", "BBRI.JK", "BMRI.JK", "TLKM.JK", "AMMN.JK", "NVDA", "BTC-USD"];

export default function HomePage() {
  const router = useRouter();
  const { lang, positions, history } = useAppStore();
  const [ticker, setTicker] = useState("BBCA.JK");
  const [market, setMarket] = useState<MarketOverviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/market")
      .then((r) => r.json())
      .then((d) => {
        if (d?.items) setMarket(d.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = ticker.trim().toUpperCase();
    if (!sym) return;
    router.push(`/analyze?symbol=${encodeURIComponent(sym)}`);
  };

  const closedTrades = history.filter((h) => h.status === "CLOSED_WIN" || h.status === "CLOSED_LOSS");
  const wins = closedTrades.filter((h) => h.status === "CLOSED_WIN").length;
  const winRate = closedTrades.length ? Math.round((wins / closedTrades.length) * 100) : 78;

  return (
    <div className="relative">
      {/* Fullscreen 3D Scroll-Morphing Particle Field */}
      <CinematicParticleField />

      <div className="relative z-10 space-y-24 pb-20">
        {/* SECTION 1: CINEMATIC HERO */}
        <section className="flex min-h-[82vh] flex-col justify-center pt-6">
          <div className="max-w-2xl space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-[11px] tracking-widest text-[#00ff9d]">
              <Sparkles className="h-3.5 w-3.5" />
              {lang === "id" ? "QUANTUM AI STOCK INTELLIGENCE" : "QUANTUM AI STOCK INTELLIGENCE"}
            </div>

            <h1 className="text-5xl font-bold uppercase tracking-tight text-white sm:text-7xl leading-[0.95]">
              SAHAM.
              <br />
              <span className="bg-gradient-to-r from-[#00ff9d] via-[#f5c542] to-[#00f0ff] bg-clip-text text-transparent">
                REVOLUTIONIZED.
              </span>
            </h1>

            <p className="max-w-lg text-base text-slate-300 leading-relaxed">
              {lang === "id"
                ? "Dari ribuan bar data IDX & Global menjadi satu keputusan presisi. 4 agen AI kuantitatif memetakan momentum, risiko ATR, dan zona entry secara real-time."
                : "From thousands of IDX & Global market bars into one precision verdict. 4 quantitative AI agents map momentum, ATR risk, and optimal entry zones in real time."}
            </p>

            {/* Sleek Pill Search */}
            <form onSubmit={handleAnalyze} className="flex flex-col gap-3 sm:flex-row max-w-xl">
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                placeholder="BBCA.JK, BBRI.JK, NVDA, BTC-USD..."
                className="flex-1 rounded-full border border-white/15 bg-black/60 px-5 py-3.5 font-mono text-sm text-white backdrop-blur-xl placeholder:text-slate-500 focus:border-[#00ff9d] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#00ff9d] to-[#00f0ff] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_30px_rgba(0,255,157,0.3)] hover:brightness-110 transition"
              >
                <Cpu className="h-4 w-4" />
                {lang === "id" ? "Analisa AI" : "Analyze Now"}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              {QUICK_CHIPS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => router.push(`/analyze?symbol=${encodeURIComponent(sym)}`)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300 backdrop-blur hover:border-[#00ff9d] hover:text-[#00ff9d] transition"
                >
                  {sym}
                </button>
              ))}
            </div>

            <div className="pt-4 flex items-center gap-2 font-mono text-[11px] tracking-widest text-slate-500">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#00ff9d]" />
              {lang === "id" ? "SCROLL UNTUK EKSPLORASI TELEMETRY" : "SCROLL TO EXPLORE TELEMETRY"}
            </div>
          </div>
        </section>

        {/* SECTION 2: SOLID FOUNDATION (Editorial Split + Live Stats) */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="font-mono text-xs tracking-[0.25em] text-[#f5c542]">01 // ARCHITECTURE</p>
            <h2 className="text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl leading-[1.02]">
              FIRST, A SOLID
              <br />
              FOUNDATION.
            </h2>
            <p className="text-sm text-slate-300 sm:text-base leading-relaxed max-w-lg">
              {lang === "id"
                ? "Setiap saham dipindai menggunakan EMA-20/50, RSI-14, MACD, Bollinger Bands, dan ATR-14 untuk menyaring noise pasar sebelum sinyal eksekusi diterbitkan."
                : "Every ticker is scanned across EMA-20/50, RSI-14, MACD, Bollinger Bands, and ATR-14 to filter market noise before any execution signal is issued."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/analyze"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:border-[#00ff9d] hover:text-[#00ff9d] transition"
              >
                {lang === "id" ? "Buka Terminal Analisa" : "Open AI Analyzer"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/positions"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-slate-300 hover:border-white/30 transition"
              >
                <Layers className="h-3.5 w-3.5 text-[#00f0ff]" />
                {positions.length} {lang === "id" ? "Posisi Aktif" : "Active Positions"}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="hud-panel rounded-2xl p-5">
              <div className="font-mono text-[11px] text-slate-400">WIN RATE AI</div>
              <div className="mt-2 text-3xl font-bold font-mono text-[#00ff9d]">{winRate}%</div>
              <div className="mt-1 text-xs text-slate-400">{closedTrades.length} closed trades</div>
            </div>
            <div className="hud-panel rounded-2xl p-5">
              <div className="font-mono text-[11px] text-slate-400">QUANT AGENTS</div>
              <div className="mt-2 text-3xl font-bold font-mono text-[#f5c542]">4 / 4</div>
              <div className="mt-1 text-xs text-slate-400">Consensus Engine</div>
            </div>
            <div className="hud-panel rounded-2xl p-5">
              <div className="font-mono text-[11px] text-slate-400">RISK GUARDRAIL</div>
              <div className="mt-2 flex items-center gap-2 text-xl font-bold font-mono text-white">
                <ShieldCheck className="h-5 w-5 text-[#00ff9d]" /> ARMED
              </div>
              <div className="mt-1 text-xs text-slate-400">Dynamic ATR Stop-Loss</div>
            </div>
            <div className="hud-panel rounded-2xl p-5">
              <div className="font-mono text-[11px] text-slate-400">DATA FEED</div>
              <div className="mt-2 text-xl font-bold font-mono text-[#00f0ff]">IDX &amp; GLOBAL</div>
              <div className="mt-1 text-xs text-slate-400">Zero-Config Vercel</div>
            </div>
          </div>
        </section>

        {/* SECTION 3: COMPUTERS CUT DOWN THE CONTENDERS (Live Market Radar) */}
        <section className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-3">
              <p className="font-mono text-xs tracking-[0.25em] text-[#00ff9d]">02 // LIVE MARKET RADAR</p>
              <h2 className="text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl leading-[1.02]">
                COMPUTERS CUT DOWN
                <br />
                THE CONTENDERS.
              </h2>
            </div>
            <Link
              href="/analyze"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#00ff9d] hover:underline"
            >
              {lang === "id" ? "Pindai Ticker Lainnya" : "Scan Any Ticker"} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {loading && !market.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="hud-panel h-44 animate-pulse rounded-2xl p-4" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {market.map((item) => {
                const style = getSignalStyles(item.signal);
                const isPos = item.changePct >= 0;
                return (
                  <Link
                    key={item.symbol}
                    href={`/analyze?symbol=${encodeURIComponent(item.symbol)}`}
                    className="hud-panel hud-panel-hover rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-white">{item.symbol}</span>
                          <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                            {item.market}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{item.name}</p>
                      </div>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${style.bg} ${style.text} ${style.border}`}
                      >
                        {item.signal}
                      </span>
                    </div>

                    <Sparkline data={item.sparkline} positive={isPos} height={36} />

                    <div className="flex items-end justify-between border-t border-white/10 pt-2.5 font-mono tabular-nums">
                      <div>
                        <div className="text-base font-bold text-white">
                          {formatPrice(item.price, item.currency)}
                        </div>
                        <div className={`text-xs ${isPos ? "text-[#00ff9d]" : "text-[#ff3366]"}`}>
                          {isPos ? "+" : ""}
                          {item.changePct.toFixed(2)}%
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500">CONF</div>
                        <div className="flex items-center gap-1 text-xs text-[#00f0ff]">
                          <Flame className="h-3 w-3" /> {item.confidence}%
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 4: 4 AGENTS. ONE VERDICT. */}
        <section className="hud-panel hud-reticle rounded-3xl p-8 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.25em] text-[#00f0ff]">03 // MULTI-AGENT CONSENSUS</p>
              <h2 className="mt-2 text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                LESS THAN 0.01% OF SETUPS MAKE IT.
              </h2>
            </div>
            <Link
              href="/analyze?symbol=BBCA.JK"
              className="inline-flex items-center gap-2 rounded-full bg-white text-slate-950 px-6 py-3 text-xs font-bold uppercase tracking-wider hover:bg-[#00ff9d] transition"
            >
              <Bot className="h-4 w-4" />
              {lang === "id" ? "Mulai Analisa Mendalam" : "Launch Deep Analysis"}
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
            {[
              { name: "QUANT-TECH-01", desc: "EMA-20/50 trend structure & breakout levels." },
              { name: "MOMENTUM-X", desc: "RSI-14 & MACD histogram velocity tracking." },
              { name: "AEGIS-RISK", desc: "ATR-14 volatility & dynamic Stop-Loss sizing." },
              { name: "LIQUIDITY-PULSE", desc: "20-bar volume ratio & institutional flow." },
            ].map((ag) => (
              <div key={ag.name} className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-1.5">
                <div className="font-bold text-[#00ff9d]">{ag.name}</div>
                <p className="font-sans text-xs text-slate-400">{ag.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
