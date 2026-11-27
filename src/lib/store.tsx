"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { AnalysisResult, HistoryItem, PositionItem } from "./types";

type Lang = "id" | "en";

interface AppContextValue {
  lang: Lang;
  toggleLang: () => void;
  positions: PositionItem[];
  history: HistoryItem[];
  jobs: Record<string, AnalysisResult>;
  openPosition: (pos: Omit<PositionItem, "id" | "openedAt">) => void;
  closePosition: (id: string, exitPrice?: number) => void;
  recordAnalysis: (result: AnalysisResult) => void;
  getJob: (jobId: string) => AnalysisResult | undefined;
}

const SEED_POSITIONS: PositionItem[] = [
  {
    id: "POS-BBCA-01",
    symbol: "BBCA.JK",
    name: "Bank Central Asia Tbk",
    currency: "IDR",
    side: "LONG",
    qty: 1200,
    entryPrice: 9875,
    currentPrice: 10150,
    takeProfit: 10650,
    stopLoss: 9550,
    openedAt: "2026-11-24T09:15:00Z",
    signal: "STRONG BUY",
  },
  {
    id: "POS-NVDA-02",
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    currency: "USD",
    side: "LONG",
    qty: 18,
    entryPrice: 136.4,
    currentPrice: 142.6,
    takeProfit: 154.0,
    stopLoss: 131.0,
    openedAt: "2026-11-25T14:30:00Z",
    signal: "BUY",
  },
  {
    id: "POS-TLKM-03",
    symbol: "TLKM.JK",
    name: "Telkom Indonesia Tbk",
    currency: "IDR",
    side: "LONG",
    qty: 3500,
    entryPrice: 2890,
    currentPrice: 2840,
    takeProfit: 3120,
    stopLoss: 2740,
    openedAt: "2026-11-26T04:10:00Z",
    signal: "HOLD",
  },
];

const SEED_HISTORY: HistoryItem[] = [
  {
    id: "HIS-001",
    symbol: "BMRI.JK",
    name: "Bank Mandiri Tbk",
    currency: "IDR",
    action: "BUY",
    entryPrice: 6150,
    exitPrice: 6425,
    qty: 2000,
    pnl: 550000,
    pnlPct: 4.47,
    signal: "STRONG BUY",
    confidence: 88,
    timestamp: "2026-11-23T08:40:00Z",
    status: "CLOSED_WIN",
  },
  {
    id: "HIS-002",
    symbol: "AAPL",
    name: "Apple Inc.",
    currency: "USD",
    action: "BUY",
    entryPrice: 221.5,
    exitPrice: 229.8,
    qty: 15,
    pnl: 124.5,
    pnlPct: 3.75,
    signal: "BUY",
    confidence: 81,
    timestamp: "2026-11-22T16:20:00Z",
    status: "CLOSED_WIN",
  },
  {
    id: "HIS-003",
    symbol: "BBRI.JK",
    name: "Bank Rakyat Indonesia",
    currency: "IDR",
    action: "BUY",
    entryPrice: 4780,
    exitPrice: 4680,
    qty: 1500,
    pnl: -150000,
    pnlPct: -2.09,
    signal: "HOLD",
    confidence: 64,
    timestamp: "2026-11-20T06:00:00Z",
    status: "CLOSED_LOSS",
  },
];

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  positions: "analisasaham_positions_v1",
  history: "analisasaham_history_v1",
  jobs: "analisasaham_jobs_v1",
  lang: "analisasaham_lang_v1",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("id");
  const [positions, setPositions] = useState<PositionItem[]>(SEED_POSITIONS);
  const [history, setHistory] = useState<HistoryItem[]>(SEED_HISTORY);
  const [jobs, setJobs] = useState<Record<string, AnalysisResult>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedPos = localStorage.getItem(STORAGE_KEYS.positions);
      const savedHis = localStorage.getItem(STORAGE_KEYS.history);
      const savedJobs = localStorage.getItem(STORAGE_KEYS.jobs);
      const savedLang = localStorage.getItem(STORAGE_KEYS.lang);

      if (savedPos) setPositions(JSON.parse(savedPos));
      if (savedHis) setHistory(JSON.parse(savedHis));
      if (savedJobs) setJobs(JSON.parse(savedJobs));
      if (savedLang === "en" || savedLang === "id") setLang(savedLang);
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.positions, JSON.stringify(positions));
    } catch {}
  }, [positions, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {}
  }, [history, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.jobs, JSON.stringify(jobs));
    } catch {}
  }, [jobs, hydrated]);

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === "id" ? "en" : "id";
      try {
        localStorage.setItem(STORAGE_KEYS.lang, next);
      } catch {}
      return next;
    });
  };

  const openPosition = (pos: Omit<PositionItem, "id" | "openedAt">) => {
    const newPos: PositionItem = {
      ...pos,
      id: `POS-${pos.symbol.replace(/[^A-Z0-9]/g, "")}-${Date.now().toString(36).toUpperCase()}`,
      openedAt: new Date().toISOString(),
    };
    setPositions((prev) => [newPos, ...prev]);
  };

  const closePosition = (id: string, exitPrice?: number) => {
    const target = positions.find((p) => p.id === id);
    if (!target) return;
    const finalExit = exitPrice ?? target.currentPrice;
    const rawDiff = target.side === "LONG" ? finalExit - target.entryPrice : target.entryPrice - finalExit;
    const pnl = Number((rawDiff * target.qty).toFixed(2));
    const pnlPct = Number(((rawDiff / Math.max(target.entryPrice, 0.0001)) * 100).toFixed(2));

    const entry: HistoryItem = {
      id: `HIS-${Date.now().toString(36).toUpperCase()}`,
      symbol: target.symbol,
      name: target.name,
      currency: target.currency,
      action: target.side === "LONG" ? "BUY" : "SELL",
      entryPrice: target.entryPrice,
      exitPrice: finalExit,
      qty: target.qty,
      pnl,
      pnlPct,
      signal: target.signal,
      confidence: 84,
      timestamp: new Date().toISOString(),
      status: pnl >= 0 ? "CLOSED_WIN" : "CLOSED_LOSS",
    };

    setPositions((prev) => prev.filter((p) => p.id !== id));
    setHistory((prev) => [entry, ...prev]);
  };

  const recordAnalysis = (result: AnalysisResult) => {
    setJobs((prev) => {
      const next = { ...prev, [result.jobId]: result };
      const keys = Object.keys(next);
      if (keys.length > 20) {
        delete next[keys[0]];
      }
      return next;
    });

    setHistory((prev) => {
      if (prev.some((h) => h.jobId === result.jobId)) return prev;
      const item: HistoryItem = {
        id: `HIS-${Date.now().toString(36).toUpperCase()}`,
        jobId: result.jobId,
        symbol: result.symbol,
        name: result.name,
        currency: result.currency,
        action: "ANALYZE",
        entryPrice: result.price,
        signal: result.signal,
        confidence: result.confidence,
        timestamp: result.updatedAt,
        status: "ANALYZED",
      };
      return [item, ...prev.slice(0, 49)];
    });
  };

  const getJob = (jobId: string) => jobs[jobId];

  return (
    <AppContext.Provider
      value={{
        lang,
        toggleLang,
        positions,
        history,
        jobs,
        openPosition,
        closePosition,
        recordAnalysis,
        getJob,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppProvider");
  return ctx;
}
