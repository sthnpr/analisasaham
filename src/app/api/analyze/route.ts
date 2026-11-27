import { NextResponse } from "next/server";
import { buildAnalysisResult, fetchCandlesFromYahoo } from "@/lib/market-engine";
import type { Timeframe } from "@/lib/types";

const VALID_TF: Timeframe[] = ["1D", "1W", "1M", "3M", "1Y"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = (searchParams.get("symbol") || "BBCA.JK").trim().toUpperCase();
  const tfParam = (searchParams.get("timeframe") || "1M").toUpperCase() as Timeframe;
  const timeframe: Timeframe = VALID_TF.includes(tfParam) ? tfParam : "1M";
  const jobId = searchParams.get("jobId") || undefined;

  const { candles, source } = await fetchCandlesFromYahoo(symbol, timeframe);
  const analysis = buildAnalysisResult(symbol, timeframe, candles, source, jobId);

  return NextResponse.json({
    ok: true,
    analysis,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const symbol = String(body?.symbol || "BBCA.JK").trim().toUpperCase();
    const tfParam = String(body?.timeframe || "1M").toUpperCase() as Timeframe;
    const timeframe: Timeframe = VALID_TF.includes(tfParam) ? tfParam : "1M";

    const { candles, source } = await fetchCandlesFromYahoo(symbol, timeframe);
    const analysis = buildAnalysisResult(symbol, timeframe, candles, source);

    return NextResponse.json({
      ok: true,
      analysis,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }
}
