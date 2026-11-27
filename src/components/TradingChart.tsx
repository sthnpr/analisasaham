"use client";

import React, { useMemo, useState } from "react";
import type { CandlePoint, Timeframe, TradeSetup } from "@/lib/types";
import { formatCompact, formatPrice } from "@/lib/format";

interface TradingChartProps {
  candles: CandlePoint[];
  currency: "IDR" | "USD";
  setup?: TradeSetup;
  timeframe: Timeframe;
  onTimeframeChange?: (tf: Timeframe) => void;
  loading?: boolean;
}

const TIMEFRAMES: Timeframe[] = ["1D", "1W", "1M", "3M", "1Y"];

export function TradingChart({
  candles,
  currency,
  setup,
  timeframe,
  onTimeframeChange,
  loading,
}: TradingChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 860;
  const height = 340;
  const padLeft = 16;
  const padRight = 76;
  const padTop = 18;
  const padBottom = 64;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { minPrice, maxPrice, maxVol } = useMemo(() => {
    if (!candles.length) return { minPrice: 0, maxPrice: 100, maxVol: 1 };
    let minP = Infinity;
    let maxP = -Infinity;
    let maxV = 1;
    for (const c of candles) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
      if (c.volume > maxV) maxV = c.volume;
    }
    if (setup) {
      minP = Math.min(minP, setup.stopLoss);
      maxP = Math.max(maxP, setup.takeProfit1);
    }
    const pad = (maxP - minP) * 0.08 || 1;
    return { minPrice: minP - pad, maxPrice: maxP + pad, maxVol: maxV };
  }, [candles, setup]);

  const active = hoverIdx !== null && candles[hoverIdx] ? candles[hoverIdx] : candles[candles.length - 1];

  const yForPrice = (p: number) => {
    const ratio = (p - minPrice) / Math.max(maxPrice - minPrice, 0.0001);
    return padTop + plotH - ratio * plotH;
  };

  const ema20Points = candles
    .map((c, i) => {
      const x = padLeft + ((i + 0.5) / Math.max(candles.length, 1)) * plotW;
      const y = yForPrice(c.ema20 ?? c.close);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const ema50Points = candles
    .map((c, i) => {
      const x = padLeft + ((i + 0.5) / Math.max(candles.length, 1)) * plotW;
      const y = yForPrice(c.ema50 ?? c.close);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const stepW = plotW / Math.max(candles.length, 1);
  const candleW = Math.max(3, Math.min(10, stepW * 0.62));

  const gridLevels = [0, 0.25, 0.5, 0.75, 1].map((r) => minPrice + (maxPrice - minPrice) * r);

  return (
    <div className="hud-panel hud-reticle rounded-2xl p-4 sm:p-5">
      {/* Top Telemetry + Timeframes */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/15 pb-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums">
          {active ? (
            <>
              <span className="text-slate-400">{active.time}</span>
              <span>
                O <strong className="text-slate-200">{formatPrice(active.open, currency)}</strong>
              </span>
              <span>
                H <strong className="text-[#00ff9d]">{formatPrice(active.high, currency)}</strong>
              </span>
              <span>
                L <strong className="text-[#ff3366]">{formatPrice(active.low, currency)}</strong>
              </span>
              <span>
                C <strong className="text-[#00f0ff]">{formatPrice(active.close, currency)}</strong>
              </span>
              <span className="text-slate-400">
                VOL <strong className="text-violet-300">{formatCompact(active.volume)}</strong>
              </span>
            </>
          ) : (
            <span className="text-slate-400">Loading telemetry...</span>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-950/80 p-1 border border-cyan-500/20">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => onTimeframeChange?.(tf)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono transition ${
                timeframe === tf
                  ? "bg-cyan-500/20 text-[#00f0ff] border border-cyan-400/40 shadow-[0_0_12px_rgba(0,240,255,0.2)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mb-2 flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#00f0ff]" /> EMA-20
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#8b5cf6]" /> EMA-50
        </span>
        {setup && (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-[#00ff9d]" /> TP1 ({formatPrice(setup.takeProfit1, currency)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-[#ff3366]" /> SL ({formatPrice(setup.stopLoss, currency)})
            </span>
          </>
        )}
      </div>

      {/* SVG Chart */}
      <div className="relative w-full overflow-hidden">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm rounded-xl">
            <span className="font-mono text-xs text-[#00f0ff] animate-pulse">SYNCING QUANT FEED...</span>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal Price Grid */}
          {gridLevels.map((lvl, idx) => {
            const y = yForPrice(lvl);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(56, 189, 248, 0.08)"
                  strokeDasharray="3 4"
                />
                <text
                  x={width - padRight + 6}
                  y={y + 3}
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {currency === "IDR" ? Math.round(lvl).toLocaleString("id-ID") : lvl.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* TP1 & SL Dashed Guides */}
          {setup && (
            <>
              <line
                x1={padLeft}
                y1={yForPrice(setup.takeProfit1)}
                x2={width - padRight}
                y2={yForPrice(setup.takeProfit1)}
                stroke="rgba(0, 255, 157, 0.5)"
                strokeWidth="1"
                strokeDasharray="5 4"
              />
              <line
                x1={padLeft}
                y1={yForPrice(setup.stopLoss)}
                x2={width - padRight}
                y2={yForPrice(setup.stopLoss)}
                stroke="rgba(255, 51, 102, 0.55)"
                strokeWidth="1"
                strokeDasharray="5 4"
              />
            </>
          )}

          {/* EMA Lines */}
          {candles.length > 1 && (
            <>
              <polyline fill="none" stroke="#8b5cf6" strokeWidth="1.5" strokeOpacity="0.75" points={ema50Points} />
              <polyline fill="none" stroke="#00f0ff" strokeWidth="1.75" points={ema20Points} />
            </>
          )}

          {/* Candlesticks + Volume Bars */}
          {candles.map((c, i) => {
            const xCenter = padLeft + (i + 0.5) * stepW;
            const isUp = c.close >= c.open;
            const color = isUp ? "#00ff9d" : "#ff3366";

            const yHigh = yForPrice(c.high);
            const yLow = yForPrice(c.low);
            const yOpen = yForPrice(c.open);
            const yClose = yForPrice(c.close);
            const bodyTop = Math.min(yOpen, yClose);
            const bodyH = Math.max(2, Math.abs(yClose - yOpen));

            const volH = (c.volume / maxVol) * 34;
            const volY = height - 18 - volH;

            return (
              <g
                key={i}
                onMouseEnter={() => setHoverIdx(i)}
                className="cursor-crosshair"
              >
                {/* Invisible hit area */}
                <rect x={xCenter - stepW / 2} y={padTop} width={stepW} height={height - padTop} fill="transparent" />

                {/* Volume bar */}
                <rect
                  x={xCenter - candleW / 2}
                  y={volY}
                  width={candleW}
                  height={volH}
                  fill={color}
                  fillOpacity={hoverIdx === i ? 0.45 : 0.18}
                  rx="1"
                />

                {/* Wick */}
                <line x1={xCenter} y1={yHigh} x2={xCenter} y2={yLow} stroke={color} strokeWidth="1.2" />

                {/* Body */}
                <rect
                  x={xCenter - candleW / 2}
                  y={bodyTop}
                  width={candleW}
                  height={bodyH}
                  fill={color}
                  fillOpacity={hoverIdx === i ? 1 : 0.85}
                  rx="1"
                />
              </g>
            );
          })}

          {/* Crosshair on hover */}
          {hoverIdx !== null && candles[hoverIdx] && (
            <line
              x1={padLeft + (hoverIdx + 0.5) * stepW}
              y1={padTop}
              x2={padLeft + (hoverIdx + 0.5) * stepW}
              y2={height - 18}
              stroke="rgba(0, 240, 255, 0.35)"
              strokeDasharray="3 3"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
