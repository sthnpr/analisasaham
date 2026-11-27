import type { SignalType } from "./types";

export function formatPrice(value: number, currency: "IDR" | "USD"): string {
  if (currency === "IDR") {
    return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
  }
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: value >= 1000 ? 2 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(Math.round(value));
}

export function getSignalStyles(signal: SignalType): {
  bg: string;
  text: string;
  border: string;
  glow: string;
} {
  switch (signal) {
    case "STRONG BUY":
      return {
        bg: "bg-emerald-500/15",
        text: "text-[#00ff9d]",
        border: "border-[#00ff9d]/40",
        glow: "shadow-[0_0_20px_rgba(0,255,157,0.2)]",
      };
    case "BUY":
      return {
        bg: "bg-cyan-500/15",
        text: "text-[#00f0ff]",
        border: "border-[#00f0ff]/40",
        glow: "shadow-[0_0_18px_rgba(0,240,255,0.18)]",
      };
    case "SELL":
      return {
        bg: "bg-amber-500/15",
        text: "text-amber-400",
        border: "border-amber-400/40",
        glow: "shadow-[0_0_16px_rgba(251,191,36,0.15)]",
      };
    case "STRONG SELL":
      return {
        bg: "bg-rose-500/15",
        text: "text-[#ff3366]",
        border: "border-[#ff3366]/45",
        glow: "shadow-[0_0_20px_rgba(255,51,102,0.22)]",
      };
    default:
      return {
        bg: "bg-violet-500/15",
        text: "text-violet-300",
        border: "border-violet-400/35",
        glow: "",
      };
  }
}
