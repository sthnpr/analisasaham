"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  Bot,
  CheckCircle2,
  Cpu,
  ExternalLink,
  PlusCircle,
  Search,
  ShieldAlert,
  Target,
} from "lucide-react";
import { TradingChart } from "@/components/TradingChart";
import { formatCompact, formatPrice, getSignalStyles } from "@/lib/format";
import { PRESET_TICKERS } from "@/lib/market-engine";
import { useAppStore } from "@/lib/store";
import type { AnalysisResult, Timeframe } from "@/lib/types";

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const initialSymbol = searchParams.get("symbol") || "BBCA.JK";

  const { lang, recordAnalysis, openPosition } = useAppStore();
  const [inputSymbol, setInputSymbol] = useState(initialSymbol);
  const [activeSymbol, setActiveSymbol] = useState(initialSymbol);
  const [timeframe, setTimeframe] = useState<Timeframe>("1M");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [addedPos, setAddedPos] = useState(false);

  const runAnalysis = useCallback(
    async (sym: string, tf: Timeframe) => {
      setLoading(true);
      setAddedPos(false);
      try {
        const res = await fetch(
          `/api/analyze?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`
        );
        const data = await res.json();
        if (data?.analysis) {
          setAnalysis(data.analysis);
          recordAnalysis(data.analysis);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    },
    [recordAnalysis]
  );

  useEffect(() => {
    setInputSymbol(initialSymbol);
    setActiveSymbol(initialSymbol);
    runAnalysis(initialSymbol, timeframe);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSymbol]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sym = inputSymbol.trim().toUpperCase();
    if (!sym) return;
    setActiveSymbol(sym);
    runAnalysis(sym, timeframe);
  };

  const handleTimeframe = (tf: Timeframe) => {
    setTimeframe(tf);
    runAnalysis(activeSymbol, tf);
  };

  const handleOpenSimPosition = () => {
    if (!analysis) return;
    const defaultQty = analysis.currency === "IDR" ? 500 : 5;
    openPosition({
      symbol: analysis.symbol,
      name: analysis.name,
      currency: analysis.currency,
      side: analysis.signal.includes("SELL") ? "SHORT" : "LONG",
      qty: defaultQty,
      entryPrice: analysis.price,
      currentPrice: analysis.price,
      takeProfit: analysis.setup.takeProfit1,
      stopLoss: analysis.setup.stopLoss,
      signal: analysis.signal,
    });
    setAddedPos(true);
  };

  const sigStyle = analysis ? getSignalStyles(analysis.signal) : getSignalStyles("HOLD");

  return (
    <div className="space-y-6">
      {/* Search & Presets */}
      <section className="hud-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={inputSymbol}
              onChange={(e) => setInputSymbol(e.target.value)}
              placeholder="Masukkan kode saham / crypto (mis. BBCA.JK, BBRI.JK, NVDA, BTC-USD)"
              className="w-full rounded-xl border border-cyan-500/25 bg-slate-950/85 py-2.5 pl-10 pr-4 font-mono text-sm text-white placeholder:text-slate-500 focus:border-[#00f0ff] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#00ff9d] px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition disabled:opacity-50"
          >
            <Cpu className="h-4 w-4" />
            {lang === "id" ? "Analisa Sekarang" : "Analyze Now"}
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_TICKERS.map((t) => (
            <button
              key={t.symbol}
              type="button"
              onClick={() => {
                setInputSymbol(t.symbol);
                setActiveSymbol(t.symbol);
                runAnalysis(t.symbol, timeframe);
              }}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                activeSymbol === t.symbol
                  ? "border-[#00f0ff] bg-cyan-500/20 text-[#00f0ff]"
                  : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-cyan-500/35 hover:text-slate-200"
              }`}
            >
              {t.symbol}
            </button>
          ))}
        </div>
      </section>

      {analysis && (
        <>
          {/* Ticker Header Banner */}
          <section className="hud-panel hud-reticle rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold font-mono text-white sm:text-3xl">{analysis.symbol}</h1>
                <span className="rounded-md border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                  {analysis.market} • {analysis.sector}
                </span>
                <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                  {analysis.dataSource === "LIVE_YAHOO" ? "LIVE MARKET FEED" : "QUANT TELEMETRY"}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400">{analysis.name}</p>
            </div>

            <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
              <div>
                <div className="text-2xl font-bold text-white sm:text-3xl">
                  {formatPrice(analysis.price, analysis.currency)}
                </div>
                <div
                  className={`text-xs font-semibold ${
                    analysis.changePct >= 0 ? "text-[#00ff9d]" : "text-[#ff3366]"
                  }`}
                >
                  {analysis.changePct >= 0 ? "+" : ""}
                  {analysis.changePct}% ({timeframe})
                </div>
              </div>

              <div className={`rounded-xl border px-4 py-2 text-center ${sigStyle.bg} ${sigStyle.border} ${sigStyle.glow}`}>
                <div className="text-[10px] text-slate-400">AI CONSENSUS</div>
                <div className={`text-base font-bold ${sigStyle.text}`}>{analysis.signal}</div>
                <div className="text-[11px] text-slate-300">
                  Score {analysis.aiScore}/100 • {analysis.confidence}% Conf
                </div>
              </div>
            </div>
          </section>

          {/* Chart + Trade Setup */}
          <section className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <TradingChart
                candles={analysis.candles}
                currency={analysis.currency}
                setup={analysis.setup}
                timeframe={timeframe}
                onTimeframeChange={handleTimeframe}
                loading={loading}
              />
            </div>

            <div className="space-y-4 lg:col-span-4">
              {/* Trade Setup Card */}
              <div className="hud-panel hud-reticle rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                    <Target className="h-4 w-4 text-[#00f0ff]" />
                    {lang === "id" ? "Rencana Eksekusi AI" : "AI Trade Setup"}
                  </h2>
                  <span className="font-mono text-xs text-[#00ff9d]">
                    R:R 1:{analysis.setup.riskRewardRatio}
                  </span>
                </div>

                <div className="space-y-2.5 font-mono text-xs tabular-nums">
                  <div className="flex justify-between rounded-lg bg-slate-950/70 px-3 py-2 border border-slate-800">
                    <span className="text-slate-400">Entry Zone</span>
                    <span className="text-white">
                      {formatPrice(analysis.setup.entryLow, analysis.currency)} –{" "}
                      {formatPrice(analysis.setup.entryHigh, analysis.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-emerald-950/30 px-3 py-2 border border-emerald-500/25">
                    <span className="text-emerald-300">Take Profit 1</span>
                    <span className="font-bold text-[#00ff9d]">
                      {formatPrice(analysis.setup.takeProfit1, analysis.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-emerald-950/20 px-3 py-2 border border-emerald-500/20">
                    <span className="text-emerald-300">Take Profit 2</span>
                    <span className="font-bold text-[#00ff9d]">
                      {formatPrice(analysis.setup.takeProfit2, analysis.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-rose-950/30 px-3 py-2 border border-rose-500/25">
                    <span className="text-rose-300">Stop Loss</span>
                    <span className="font-bold text-[#ff3366]">
                      {formatPrice(analysis.setup.stopLoss, analysis.currency)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleOpenSimPosition}
                    disabled={addedPos}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 px-4 py-2.5 text-xs font-bold text-[#00f0ff] hover:bg-cyan-500/30 transition disabled:opacity-60"
                  >
                    {addedPos ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#00ff9d]" />
                        {lang === "id" ? "Ditambahkan ke Posisi Aktif" : "Added to Active Positions"}
                      </>
                    ) : (
                      <>
                        <PlusCircle className="h-4 w-4" />
                        {lang === "id" ? "Simulasikan Posisi Baru" : "Open Simulated Position"}
                      </>
                    )}
                  </button>

                  <Link
                    href={`/analyze/${encodeURIComponent(analysis.jobId)}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2 font-mono text-xs text-slate-300 hover:border-violet-400/50 hover:text-violet-200 transition"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {lang === "id" ? "Buka Laporan Job" : "Open Job Report"} ({analysis.jobId})
                  </Link>
                </div>
              </div>

              {/* Technical Matrix */}
              <div className="hud-panel rounded-2xl p-5 space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Activity className="h-4 w-4 text-violet-400" />
                  {lang === "id" ? "Matriks Teknikal" : "Technical Matrix"}
                </h2>
                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums">
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">RSI (14)</div>
                    <div className="text-sm font-bold text-white">{analysis.indicators.rsi14}</div>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">MACD HIST</div>
                    <div
                      className={`text-sm font-bold ${
                        analysis.indicators.macdHist >= 0 ? "text-[#00ff9d]" : "text-[#ff3366]"
                      }`}
                    >
                      {analysis.indicators.macdHist}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">SUPPORT</div>
                    <div className="text-sm font-bold text-cyan-300">
                      {formatPrice(analysis.indicators.support, analysis.currency)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">RESISTANCE</div>
                    <div className="text-sm font-bold text-violet-300">
                      {formatPrice(analysis.indicators.resistance, analysis.currency)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">VOLUME</div>
                    <div className="text-sm font-bold text-white">{formatCompact(analysis.volume)}</div>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">ATR (14)</div>
                    <div className="text-sm font-bold text-amber-300">{analysis.indicators.atr14}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4 AI Agents Breakdown */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Bot className="h-5 w-5 text-[#00f0ff]" />
              {lang === "id" ? "Konsensus 4 Agen AI" : "4-Agent AI Consensus"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {analysis.agents.map((ag) => {
                const isBull = ag.bias === "BULLISH";
                const isBear = ag.bias === "BEARISH";
                return (
                  <div key={ag.agent} className="hud-panel rounded-2xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#00f0ff]">{ag.agent}</span>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          isBull
                            ? "bg-emerald-500/15 text-[#00ff9d]"
                            : isBear
                              ? "bg-rose-500/15 text-[#ff3366]"
                              : "bg-violet-500/15 text-violet-300"
                        }`}
                      >
                        {ag.bias} • {ag.score}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">{ag.role}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {lang === "id" ? ag.summaryId : ag.summaryEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-200/80">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            {lang === "id"
              ? "Disclaimer: Analisa ini bersifat informasional & kuantitatif, bukan ajakan membeli/menjual efek. Selalu gunakan manajemen risiko."
              : "Disclaimer: Quantitative & informational analysis only, not financial advice. Always apply proper risk management."}
          </div>
        </>
      )}
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense
      fallback={
        <div className="hud-panel rounded-2xl p-8 text-center font-mono text-sm text-[#00f0ff] animate-pulse">
          INITIALIZING AI ANALYZER...
        </div>
      }
    >
      <AnalyzeContent />
    </Suspense>
  );
}
