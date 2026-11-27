"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Bot, Cpu, Target } from "lucide-react";
import { TradingChart } from "@/components/TradingChart";
import { formatPrice, getSignalStyles } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { AnalysisResult } from "@/lib/types";

export default function AnalyzeJobPage() {
  const params = useParams<{ jobId: string }>();
  const jobId = decodeURIComponent(params.jobId || "");
  const { lang, getJob } = useAppStore();
  const [job, setJob] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = getJob(jobId);
    if (cached) {
      setJob(cached);
      setLoading(false);
      return;
    }

    // Fallback: extract symbol from JOB-<SYM>-<TS> or default to BBCA.JK
    const parts = jobId.split("-");
    const rawSym = parts.length >= 2 && parts[0] === "JOB" ? parts[1] : "BBCAJK";
    const guessedSymbol = rawSym.endsWith("JK") && rawSym.length > 2 ? `${rawSym.slice(0, -2)}.JK` : rawSym;

    fetch(`/api/analyze?symbol=${encodeURIComponent(guessedSymbol)}&jobId=${encodeURIComponent(jobId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.analysis) setJob(d.analysis);
      })
      .finally(() => setLoading(false));
  }, [jobId, getJob]);

  if (loading) {
    return (
      <div className="hud-panel rounded-2xl p-8 text-center font-mono text-sm text-[#00f0ff] animate-pulse">
        LOADING REPORT {jobId}...
      </div>
    );
  }

  if (!job) {
    return (
      <div className="hud-panel rounded-2xl p-8 text-center space-y-3">
        <p className="font-mono text-sm text-rose-400">Job {jobId} not found.</p>
        <Link href="/analyze" className="inline-flex items-center gap-1.5 text-xs text-[#00f0ff] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Analyzer
        </Link>
      </div>
    );
  }

  const sig = getSignalStyles(job.signal);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/analyze?symbol=${encodeURIComponent(job.symbol)}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 font-mono text-xs text-slate-300 hover:border-[#00f0ff] hover:text-[#00f0ff] transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {lang === "id" ? "Kembali ke Analyzer" : "Back to Analyzer"}
        </Link>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
          <Cpu className="h-4 w-4 text-[#00f0ff]" />
          REPORT ID: <span className="text-white">{job.jobId}</span>
        </div>
      </div>

      <section className="hud-panel hud-reticle rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono text-white">
            {job.symbol} — {job.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-400">
            Generated {new Date(job.updatedAt).toLocaleString()} • Timeframe {job.timeframe}
          </p>
        </div>

        <div className={`rounded-xl border px-4 py-2 text-center font-mono ${sig.bg} ${sig.border}`}>
          <div className={`text-base font-bold ${sig.text}`}>{job.signal}</div>
          <div className="text-xs text-slate-300">
            AI Score {job.aiScore}/100 • {job.confidence}%
          </div>
        </div>
      </section>

      <TradingChart candles={job.candles} currency={job.currency} setup={job.setup} timeframe={job.timeframe} />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="hud-panel rounded-2xl p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Target className="h-4 w-4 text-[#00f0ff]" /> Execution Blueprint
          </h2>
          <div className="space-y-2 font-mono text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-400">Spot Price</span>
              <span className="text-white">{formatPrice(job.price, job.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Take Profit 1 / 2</span>
              <span className="text-[#00ff9d]">
                {formatPrice(job.setup.takeProfit1, job.currency)} / {formatPrice(job.setup.takeProfit2, job.currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Stop Loss</span>
              <span className="text-[#ff3366]">{formatPrice(job.setup.stopLoss, job.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Risk / Reward</span>
              <span className="text-cyan-300">1 : {job.setup.riskRewardRatio}</span>
            </div>
          </div>
        </div>

        <div className="hud-panel rounded-2xl p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Bot className="h-4 w-4 text-violet-400" /> Agent Notes
          </h2>
          <div className="space-y-2 text-xs text-slate-300">
            {job.agents.map((a) => (
              <div key={a.agent} className="border-b border-slate-800/80 pb-1.5 last:border-none">
                <span className="font-mono text-[#00f0ff]">{a.agent}:</span>{" "}
                {lang === "id" ? a.summaryId : a.summaryEn}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
