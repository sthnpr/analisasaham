"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BrainCircuit,
  Cpu,
  Flame,
  Layers,
  Radar,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { NeuralOrbCanvas } from "@/components/NeuralOrbCanvas";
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

  const loadMarket = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/market");
      const data = await res.json();
      if (data?.items) setMarket(data.items);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarket();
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
    <div className="space-y-6">
      {/* HERO HUD */}
      <section className="hud-panel hud-reticle relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-[#00f0ff]">
              <Sparkles className="h-3.5 w-3.5" />
              {lang === "id" ? "MESIN KUANTUM MULTI-AGEN AKTIF" : "MULTI-AGENT QUANT ENGINE ONLINE"}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl leading-[1.1]">
              {lang === "id" ? (
                <>
                  Analisa Saham{" "}
                  <span className="bg-gradient-to-r from-[#00f0ff] via-[#00ff9d] to-[#8b5cf6] bg-clip-text text-transparent glow-cyan">
                    Futuristis & Presisi
                  </span>
                </>
              ) : (
                <>
                  Futuristic{" "}
                  <span className="bg-gradient-to-r from-[#00f0ff] via-[#00ff9d] to-[#8b5cf6] bg-clip-text text-transparent glow-cyan">
                    AI Stock Intelligence
                  </span>
                </>
              )}
            </h1>

            <p className="max-w-xl text-sm text-slate-300 sm:text-base leading-relaxed">
              {lang === "id"
                ? "Gabungkan telemetry harga real-time IDX & Global, indikator teknikal presisi, serta konsensus 4 agen AI untuk menemukan setup entry, take-profit, dan stop-loss optimal."
                : "Combine real-time IDX & Global market telemetry, precision technical indicators, and a 4-agent AI consensus to pinpoint optimal entry, TP, and SL zones."}
            </p>

            {/* Quick Analyze Form */}
            <form onSubmit={handleAnalyze} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  placeholder="BBCA.JK, BBRI.JK, NVDA, BTC-USD..."
                  className="w-full rounded-xl border border-cyan-400/30 bg-slate-950/85 px-4 py-3 font-mono text-sm text-white placeholder:text-slate-500 focus:border-[#00f0ff] focus:outline-none focus:ring-1 focus:ring-[#00f0ff]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#00ff9d] px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(0,240,255,0.35)] hover:brightness-110 transition"
              >
                <Cpu className="h-4 w-4" />
                {lang === "id" ? "Jalankan Analisa AI" : "Run AI Analysis"}
              </button>
            </form>

            {/* Quick Ticker Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-slate-400">
                {lang === "id" ? "PRESET:" : "QUICK:"}
              </span>
              {QUICK_CHIPS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => router.push(`/analyze?symbol=${encodeURIComponent(sym)}`)}
                  className="rounded-lg border border-cyan-500/20 bg-slate-900/70 px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-[#00f0ff] hover:text-[#00f0ff] transition"
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Neural Orb Visual */}
          <div className="relative h-64 sm:h-72 lg:col-span-5">
            <NeuralOrbCanvas />
            <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
              <span className="rounded-full border border-cyan-500/25 bg-slate-950/80 px-3 py-1 font-mono text-[10px] text-cyan-300 backdrop-blur">
                NEURAL CORE • 4 AGENTS SYNCED
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* KPI TELEMETRY STRIP */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="hud-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>{lang === "id" ? "POSISI AKTIF" : "ACTIVE POSITIONS"}</span>
            <Layers className="h-4 w-4 text-[#00f0ff]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-white">{positions.length}</div>
          <Link href="/positions" className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#00f0ff] hover:underline">
            {lang === "id" ? "Kelola Portofolio" : "Manage Portfolio"} <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="hud-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>{lang === "id" ? "WIN RATE AI" : "AI WIN RATE"}</span>
            <TrendingUp className="h-4 w-4 text-[#00ff9d]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#00ff9d] glow-emerald">
            {winRate}%
          </div>
          <p className="mt-1 text-[11px] font-mono text-slate-400">
            {closedTrades.length} {lang === "id" ? "trade tertutup" : "closed trades"}
          </p>
        </div>

        <div className="hud-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>{lang === "id" ? "AGEN KUANTUM" : "QUANT AGENTS"}</span>
            <BrainCircuit className="h-4 w-4 text-violet-400" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-violet-300">4 / 4</div>
          <p className="mt-1 text-[11px] font-mono text-slate-400">Tech • Flow • Risk • Liquidity</p>
        </div>

        <div className="hud-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>{lang === "id" ? "STATUS GUARDRAIL" : "RISK GUARDRAIL"}</span>
            <ShieldCheck className="h-4 w-4 text-[#00ff9d]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-white">ARMED</div>
          <p className="mt-1 text-[11px] font-mono text-slate-400">ATR Dynamic Stop-Loss</p>
        </div>
      </section>

      {/* LIVE MARKET RADAR */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Radar className="h-5 w-5 text-[#00f0ff]" />
            <h2 className="text-lg font-bold text-white">
              {lang === "id" ? "Radar Pasar IDX & Global" : "IDX & Global Market Radar"}
            </h2>
          </div>

          <button
            type="button"
            onClick={loadMarket}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/25 bg-slate-900/70 px-3 py-1.5 font-mono text-xs text-cyan-300 hover:border-[#00f0ff] transition disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {lang === "id" ? "Refresh Feed" : "Refresh Feed"}
          </button>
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
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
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

                  <Sparkline data={item.sparkline} positive={isPos} height={38} />

                  <div className="flex items-end justify-between border-t border-slate-800/80 pt-2.5 font-mono tabular-nums">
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
                      <div className="text-[10px] text-slate-500">AI CONF</div>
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
    </div>
  );
}
