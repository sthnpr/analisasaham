"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, History as HistoryIcon } from "lucide-react";
import { formatPrice, getSignalStyles } from "@/lib/format";
import { useAppStore } from "@/lib/store";

type FilterType = "ALL" | "CLOSED_WIN" | "CLOSED_LOSS" | "ANALYZED";

export default function HistoryPage() {
  const { lang, history } = useAppStore();
  const [filter, setFilter] = useState<FilterType>("ALL");

  const filtered = history.filter((item) => (filter === "ALL" ? true : item.status === filter));

  return (
    <div className="space-y-6">
      <section className="hud-panel hud-reticle rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-xl font-bold text-white sm:text-2xl">
            <HistoryIcon className="h-6 w-6 text-[#00f0ff]" />
            {lang === "id" ? "Riwayat Trade & Analisa AI" : "Trade & AI Analysis Ledger"}
          </h1>
          <p className="mt-1 text-xs font-mono text-slate-400">
            {lang === "id"
              ? "Log lengkap eksekusi simulasi dan riwayat pemindaian AI."
              : "Complete audit log of simulated executions and AI scan history."}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {(["ALL", "CLOSED_WIN", "CLOSED_LOSS", "ANALYZED"] as FilterType[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg border px-3 py-1.5 transition ${
                filter === f
                  ? "border-[#00f0ff] bg-cyan-500/20 text-[#00f0ff]"
                  : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </section>

      <section className="hud-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b border-cyan-500/15 bg-slate-950/70 text-[11px] text-slate-400">
              <tr>
                <th className="px-4 py-3">TICKER</th>
                <th className="px-4 py-3">ACTION</th>
                <th className="px-4 py-3">SIGNAL</th>
                <th className="px-4 py-3">ENTRY / SPOT</th>
                <th className="px-4 py-3">EXIT</th>
                <th className="px-4 py-3">P&amp;L</th>
                <th className="px-4 py-3">TIME</th>
                <th className="px-4 py-3 text-right">REPORT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 tabular-nums">
              {filtered.map((row) => {
                const sig = getSignalStyles(row.signal);
                const isWin = (row.pnl ?? 0) >= 0;
                return (
                  <tr key={row.id} className="hover:bg-cyan-500/5 transition">
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{row.symbol}</div>
                      <div className="text-[11px] text-slate-500">{row.name}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
                        {row.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded border px-2 py-0.5 text-[10px] ${sig.bg} ${sig.text} ${sig.border}`}>
                        {row.signal}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-200">{formatPrice(row.entryPrice, row.currency)}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {row.exitPrice != null ? formatPrice(row.exitPrice, row.currency) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {row.pnl != null ? (
                        <span className={isWin ? "text-[#00ff9d] font-bold" : "text-[#ff3366] font-bold"}>
                          {isWin ? "+" : ""}
                          {formatPrice(row.pnl, row.currency)} ({isWin ? "+" : ""}
                          {row.pnlPct?.toFixed(2)}%)
                        </span>
                      ) : (
                        <span className="text-slate-500">AI SCAN ({row.confidence}%)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(row.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={
                          row.jobId
                            ? `/analyze/${encodeURIComponent(row.jobId)}`
                            : `/analyze?symbol=${encodeURIComponent(row.symbol)}`
                        }
                        className="inline-flex items-center gap-1 text-[#00f0ff] hover:underline"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
