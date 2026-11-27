import { NextResponse } from "next/server";
import { getMarketOverview } from "@/lib/market-engine";

const DEFAULT_SYMBOLS = [
  "BBCA.JK",
  "BBRI.JK",
  "BMRI.JK",
  "TLKM.JK",
  "AMMN.JK",
  "NVDA",
  "AAPL",
  "BTC-USD",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("symbols");
  const symbols = raw
    ? raw
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 12)
    : DEFAULT_SYMBOLS;

  const items = await getMarketOverview(symbols);
  return NextResponse.json({
    ok: true,
    updatedAt: new Date().toISOString(),
    items,
  });
}
