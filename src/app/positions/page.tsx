"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, Shield, XCircle } from "lucide-react";
import { formatPrice, getSignalStyles } from "@/lib/format";
import { useAppStore } from "@/lib/store";

export default function PositionsPage() {
  const { lang, positions, closePosition } = useAppStore();

  const totalIdrValue = positions
    .filter((p) => p.currency === "IDR")
    .reduce((acc, p) => acc + p.currentPrice * p.qty, 0);

  const totalUsdValue = positions
    .filter((p) => p.currency === "USD")
    .reduce((acc, p) => acc + p.currentPrice * p.qty, 0);

  return (
    <div className="space-y-6">
      <section className="hud-panel hud-reticle rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-xl font-bold text-white sm:text-2xl">
            <Layers className="h-6 w-6 text-[#00f0ff]" />
            {lang === "id" ? "Manajer Posisi Aktif" : "Active Positions Manager"}
          </h1>
          <p className="mt-1 text-xs font-mono text-slate-400">
            {lang === "id"
              ? "Pantau eksposur portofolio, target TP/SL, dan unrealized P&L secara real-time."
              : "Monitor portfolio exposure, TP/SL guardrails, and unrealized P&L in real time."}
          </p>
        </div>

        <div className="flex flex-wrap gap-4 font-mono tabular-nums">
          <div className="rounded-xl border border-cyan-500/20 bg-slate-950/80 px-4 py-2">
            <div className="text-[10px] text-slate-400">IDX EXPOSURE</div>
            <div className="text-base font-bold text-white">{formatPrice(totalIdrValue, "IDR")}</div>
          </div>
          <div className="rounded-xl border border-violet-500/20 bg-slate-950/80 px-4 py-2">
            <div className="text-[10px] text-slate-400">US / CRYPTO</div>
            <div className="text-base font-bold text-white">{formatPrice(totalUsdValue, "USD")}</div>
          </div>
        </div>
      </section>

      {positions.length === 0 ? (
        <div className="hud-panel rounded-2xl p-10 text-center space-y-3">
          <p className="font-mono text-sm text-slate-400">
            {lang === "id" ? "Belum ada posisi aktif." : "No active positions yet."}
          </p>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 px-4 py-2 text-xs font-bold text-[#00f0ff]"
          >
            {lang === "id" ? "Cari Setup di AI Analyzer" : "Find Setup in AI Analyzer"}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {positions.map((pos) => {
            const diff = pos.side === "LONG" ? pos.currentPrice - pos.entryPrice : pos.entryPrice - pos.currentPrice;
            const pnl = diff * pos.qty;
            const pnlPct = (diff / Math.max(pos.entryPrice, 0.0001)) * 100;
            const isWin = pnl >= 0;
            const sig = getSignalStyles(pos.signal);

            return (
              <div key={pos.id} className="hud-panel hud-panel-hover rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/analyze?symbol=${encodeURIComponent(pos.symbol)}`}
                        className="font-mono text-lg font-bold text-white hover:text-[#00f0ff] transition"
                      >
                        {pos.symbol}
                      </Link>
                      <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-[#00f0ff]">
                        {pos.side}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{pos.name}</p>
                  </div>

                  <span className={`rounded border px-2 py-0.5 font-mono text-[10px] ${sig.bg} ${sig.text} ${sig.border}`}>
                    {pos.signal}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">ENTRY</div>
                    <div className="text-slate-200">{formatPrice(pos.entryPrice, pos.currency)}</div>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500">MARK</div>
                    <div className="text-white font-bold">{formatPrice(pos.currentPrice, pos.currency)}</div>
                  </div>
                  <div className="rounded-lg bg-emerald-950/20 p-2.5 border border-emerald-500/20">
                    <div className="text-[10px] text-emerald-400">TAKE PROFIT</div>
                    <div className="text-[#00ff9d]">{formatPrice(pos.takeProfit, pos.currency)}</div>
                  </div>
                  <div className="rounded-lg bg-rose-950/20 p-2.5 border border-rose-500/20">
                    <div className="text-[10px] text-rose-400">STOP LOSS</div>
                    <div className="text-[#ff3366]">{formatPrice(pos.stopLoss, pos.currency)}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-800 pt-3 font-mono tabular-nums">
                  <div>
                    <div className="text-[10px] text-slate-500">UNREALIZED P&L ({pos.qty} units)</div>
                    <div className={`text-sm font-bold ${isWin ? "text-[#00ff9d]" : "text-[#ff3366]"}`}>
                      {isWin ? "+" : ""}
                      {formatPrice(pnl, pos.currency)} ({isWin ? "+" : ""}
                      {pnlPct.toFixed(2)}%)
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => closePosition(pos.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/25 transition"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {lang === "id" ? "Tutup" : "Close"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
        <Shield className="h-3.5 w-3.5 text-[#00f0ff]" />
        {lang === "id"
          ? "Menutup posisi akan mencatat hasil trade secara otomatis ke halaman Riwayat."
          : "Closing a position automatically logs the realized trade into the History ledger."}
      </div>
    </div>
  );
}
