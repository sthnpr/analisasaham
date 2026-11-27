import type {
  AnalysisResult,
  AgentVerdict,
  CandlePoint,
  MarketOverviewItem,
  SignalType,
  TechnicalIndicators,
  TickerMeta,
  Timeframe,
} from "./types";

export const PRESET_TICKERS: TickerMeta[] = [
  { symbol: "BBCA.JK", name: "Bank Central Asia Tbk", market: "IDX", currency: "IDR", sector: "Banking" },
  { symbol: "BBRI.JK", name: "Bank Rakyat Indonesia", market: "IDX", currency: "IDR", sector: "Banking" },
  { symbol: "BMRI.JK", name: "Bank Mandiri Tbk", market: "IDX", currency: "IDR", sector: "Banking" },
  { symbol: "TLKM.JK", name: "Telkom Indonesia Tbk", market: "IDX", currency: "IDR", sector: "Telecom" },
  { symbol: "AMMN.JK", name: "Amman Mineral Intl", market: "IDX", currency: "IDR", sector: "Mining" },
  { symbol: "BREN.JK", name: "Barito Renewables", market: "IDX", currency: "IDR", sector: "Energy" },
  { symbol: "ASII.JK", name: "Astra International", market: "IDX", currency: "IDR", sector: "Conglomerate" },
  { symbol: "^JKSE", name: "IHSG Composite Index", market: "INDEX", currency: "IDR", sector: "Index" },
  { symbol: "NVDA", name: "NVIDIA Corporation", market: "US", currency: "USD", sector: "Semiconductors" },
  { symbol: "AAPL", name: "Apple Inc.", market: "US", currency: "USD", sector: "Technology" },
  { symbol: "TSLA", name: "Tesla Inc.", market: "US", currency: "USD", sector: "Automotive & AI" },
  { symbol: "BTC-USD", name: "Bitcoin USD", market: "CRYPTO", currency: "USD", sector: "Digital Asset" },
];

const BASE_PRICES: Record<string, number> = {
  "BBCA.JK": 10150,
  "BBRI.JK": 4680,
  "BMRI.JK": 6425,
  "TLKM.JK": 2840,
  "AMMN.JK": 9350,
  "BREN.JK": 7450,
  "ASII.JK": 5025,
  "^JKSE": 7285,
  NVDA: 142.6,
  AAPL: 229.8,
  TSLA: 338.4,
  "BTC-USD": 94250,
};

export function resolveTickerMeta(rawSymbol: string): TickerMeta {
  const sym = rawSymbol.trim().toUpperCase();
  const found = PRESET_TICKERS.find((t) => t.symbol === sym);
  if (found) return found;

  const isIdx = sym.endsWith(".JK") || sym === "^JKSE";
  const isCrypto = sym.endsWith("-USD") || sym.endsWith("USDT");
  return {
    symbol: sym,
    name: sym.replace(".JK", " Tbk").replace("-USD", " / USD"),
    market: isIdx ? "IDX" : isCrypto ? "CRYPTO" : "US",
    currency: isIdx ? "IDR" : "USD",
    sector: isCrypto ? "Digital Asset" : isIdx ? "IDX Equity" : "Global Equity",
  };
}

function hashSymbol(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generateDeterministicCandles(symbol: string, timeframe: Timeframe, count = 72): CandlePoint[] {
  const seed = hashSymbol(symbol + timeframe);
  const base = BASE_PRICES[symbol] ?? (symbol.endsWith(".JK") ? 3500 + (seed % 5000) : 85 + (seed % 250));
  const isIdr = symbol.endsWith(".JK") || symbol === "^JKSE";
  const volScale = symbol.includes("BTC") ? 0.022 : isIdr ? 0.014 : 0.018;

  const now = Date.now();
  const stepMs =
    timeframe === "1D"
      ? 15 * 60 * 1000
      : timeframe === "1W"
        ? 2 * 60 * 60 * 1000
        : timeframe === "1M"
          ? 12 * 60 * 60 * 1000
          : timeframe === "3M"
            ? 24 * 60 * 60 * 1000
            : 5 * 24 * 60 * 60 * 1000;

  let price = base * (0.92 + ((seed % 16) / 100));
  const candles: CandlePoint[] = [];

  for (let i = 0; i < count; i++) {
    const t = now - (count - 1 - i) * stepMs;
    const wave = Math.sin((i + (seed % 13)) * 0.28) * 0.45 + Math.cos((i + (seed % 7)) * 0.14) * 0.35;
    const drift = ((seed % 3 === 0 ? 1 : seed % 3 === 1 ? 0.3 : -0.4) * 0.0018);
    const pctMove = wave * volScale + drift;

    const open = price;
    const close = Math.max(open * (1 + pctMove), isIdr ? 50 : 1);
    const wickUp = Math.abs(Math.sin(i * 1.7 + seed)) * volScale * 0.65;
    const wickDown = Math.abs(Math.cos(i * 1.3 + seed)) * volScale * 0.65;
    const high = Math.max(open, close) * (1 + wickUp);
    const low = Math.min(open, close) * (1 - wickDown);
    const volume = Math.round((isIdr ? 14_000_000 : 8_500_000) * (0.55 + Math.abs(wave) + ((i * 7 + seed) % 10) * 0.08));

    const d = new Date(t);
    const label =
      timeframe === "1D"
        ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

    candles.push({
      time: label,
      timestamp: t,
      open: roundPrice(open, isIdr),
      high: roundPrice(high, isIdr),
      low: roundPrice(low, isIdr),
      close: roundPrice(close, isIdr),
      volume,
    });
    price = close;
  }

  return attachEmas(candles);
}

function roundPrice(val: number, isIdr: boolean): number {
  if (isIdr) return Math.round(val);
  if (val >= 1000) return Number(val.toFixed(2));
  return Number(val.toFixed(2));
}

function attachEmas(candles: CandlePoint[]): CandlePoint[] {
  const k20 = 2 / 21;
  const k50 = 2 / 51;
  let ema20 = candles[0]?.close ?? 0;
  let ema50 = candles[0]?.close ?? 0;

  return candles.map((c, idx) => {
    if (idx > 0) {
      ema20 = c.close * k20 + ema20 * (1 - k20);
      ema50 = c.close * k50 + ema50 * (1 - k50);
    }
    return {
      ...c,
      ema20: Number(ema20.toFixed(2)),
      ema50: Number(ema50.toFixed(2)),
    };
  });
}

function mapTimeframeToYahoo(tf: Timeframe): { range: string; interval: string } {
  switch (tf) {
    case "1D":
      return { range: "5d", interval: "15m" };
    case "1W":
      return { range: "1mo", interval: "1h" };
    case "1M":
      return { range: "3mo", interval: "1d" };
    case "3M":
      return { range: "6mo", interval: "1d" };
    case "1Y":
      return { range: "2y", interval: "1wk" };
  }
}

export async function fetchCandlesFromYahoo(
  symbol: string,
  timeframe: Timeframe
): Promise<{ candles: CandlePoint[]; source: "LIVE_YAHOO" | "QUANT_SIM" }> {
  const { range, interval } = mapTimeframeToYahoo(timeframe);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3800);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AnalisaSaham/1.0",
      },
      next: { revalidate: 60 },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { candles: generateDeterministicCandles(symbol, timeframe), source: "QUANT_SIM" };
    }

    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const timestamps: number[] = result?.timestamp ?? [];
    const quote = result?.indicators?.quote?.[0];

    if (!timestamps.length || !quote) {
      return { candles: generateDeterministicCandles(symbol, timeframe), source: "QUANT_SIM" };
    }

    const isIdr = symbol.endsWith(".JK") || symbol === "^JKSE";
    const parsed: CandlePoint[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      const o = quote.open?.[i];
      const h = quote.high?.[i];
      const l = quote.low?.[i];
      const c = quote.close?.[i];
      const v = quote.volume?.[i] ?? 0;

      if (o == null || h == null || l == null || c == null) continue;
      const ms = timestamps[i] * 1000;
      const d = new Date(ms);
      const label =
        timeframe === "1D"
          ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
          : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

      parsed.push({
        time: label,
        timestamp: ms,
        open: roundPrice(o, isIdr),
        high: roundPrice(h, isIdr),
        low: roundPrice(l, isIdr),
        close: roundPrice(c, isIdr),
        volume: Math.round(v),
      });
    }

    if (parsed.length < 15) {
      return { candles: generateDeterministicCandles(symbol, timeframe), source: "QUANT_SIM" };
    }

    const sliced = parsed.slice(-72);
    return { candles: attachEmas(sliced), source: "LIVE_YAHOO" };
  } catch {
    return { candles: generateDeterministicCandles(symbol, timeframe), source: "QUANT_SIM" };
  }
}

export function computeIndicators(candles: CandlePoint[]): TechnicalIndicators {
  const closes = candles.map((c) => c.close);
  const n = closes.length;
  const last = candles[n - 1];

  // RSI 14
  let gains = 0;
  let losses = 0;
  const period = Math.min(14, n - 1);
  for (let i = n - period; i < n; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }
  const avgGain = gains / Math.max(period, 1);
  const avgLoss = losses / Math.max(period, 1);
  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const rsi14 = Number((100 - 100 / (1 + rs)).toFixed(2));

  // EMA 12 & 26 for MACD
  const ema = (len: number) => {
    const k = 2 / (len + 1);
    let val = closes[0];
    for (let i = 1; i < n; i++) val = closes[i] * k + val * (1 - k);
    return val;
  };
  const ema12 = ema(12);
  const ema26 = ema(26);
  const macd = Number((ema12 - ema26).toFixed(2));
  const macdSignal = Number((macd * 0.82).toFixed(2));
  const macdHist = Number((macd - macdSignal).toFixed(2));

  // Bollinger Bands (20)
  const bbSlice = closes.slice(-20);
  const bbMiddle = bbSlice.reduce((a, b) => a + b, 0) / bbSlice.length;
  const variance = bbSlice.reduce((a, b) => a + Math.pow(b - bbMiddle, 2), 0) / bbSlice.length;
  const stdDev = Math.sqrt(variance);
  const bbUpper = Number((bbMiddle + 2 * stdDev).toFixed(2));
  const bbLower = Number((bbMiddle - 2 * stdDev).toFixed(2));

  // ATR 14
  let trSum = 0;
  for (let i = Math.max(1, n - 14); i < n; i++) {
    const tr = Math.max(
      candles[i].high - candles[i].low,
      Math.abs(candles[i].high - candles[i - 1].close),
      Math.abs(candles[i].low - candles[i - 1].close)
    );
    trSum += tr;
  }
  const atr14 = Number((trSum / Math.min(14, n - 1)).toFixed(2));

  const recentLow = Math.min(...candles.slice(-24).map((c) => c.low));
  const recentHigh = Math.max(...candles.slice(-24).map((c) => c.high));

  const avgVol = candles.slice(-20).reduce((a, c) => a + c.volume, 0) / Math.max(1, Math.min(20, n));
  const volumeRatio = Number((last.volume / Math.max(1, avgVol)).toFixed(2));

  return {
    rsi14,
    macd,
    macdSignal,
    macdHist,
    ema20: last.ema20 ?? last.close,
    ema50: last.ema50 ?? last.close,
    bbUpper,
    bbMiddle: Number(bbMiddle.toFixed(2)),
    bbLower,
    atr14,
    support: recentLow,
    resistance: recentHigh,
    volumeRatio,
  };
}

export function buildAnalysisResult(
  symbolInput: string,
  timeframe: Timeframe,
  candles: CandlePoint[],
  dataSource: "LIVE_YAHOO" | "QUANT_SIM",
  customJobId?: string
): AnalysisResult {
  const meta = resolveTickerMeta(symbolInput);
  const isIdr = meta.currency === "IDR";
  const last = candles[candles.length - 1];
  const prev = candles[Math.max(0, candles.length - 2)];
  const first = candles[0];

  const change = roundPrice(last.close - prev.close, isIdr);
  const changePct = Number((((last.close - first.close) / Math.max(first.close, 0.0001)) * 100).toFixed(2));
  const indicators = computeIndicators(candles);

  // Multi-agent scoring
  const trendScore = Math.min(95, Math.max(18, Math.round(50 + (indicators.ema20 > indicators.ema50 ? 22 : -18) + (last.close > indicators.ema20 ? 15 : -12))));
  const momentumScore = Math.min(
    96,
    Math.max(15, Math.round(indicators.rsi14 > 70 ? 54 : indicators.rsi14 < 35 ? 78 : 50 + (indicators.macdHist > 0 ? 24 : -16)))
  );
  const volatilityPct = (indicators.atr14 / Math.max(last.close, 1)) * 100;
  const riskScore = Math.min(94, Math.max(25, Math.round(85 - volatilityPct * 6)));
  const volumeScore = Math.min(95, Math.max(25, Math.round(52 + (indicators.volumeRatio - 1) * 28)));

  const aiScore = Math.round(trendScore * 0.34 + momentumScore * 0.28 + riskScore * 0.2 + volumeScore * 0.18);
  const confidence = Math.min(96, Math.max(58, Math.round(62 + Math.abs(aiScore - 50) * 0.72)));

  let signal: SignalType = "HOLD";
  if (aiScore >= 76) signal = "STRONG BUY";
  else if (aiScore >= 60) signal = "BUY";
  else if (aiScore <= 28) signal = "STRONG SELL";
  else if (aiScore <= 42) signal = "SELL";

  const agents: AgentVerdict[] = [
    {
      agent: "QUANT-TECH-01",
      role: "Trend & Structure Agent",
      score: trendScore,
      bias: trendScore >= 58 ? "BULLISH" : trendScore <= 42 ? "BEARISH" : "NEUTRAL",
      summaryId:
        indicators.ema20 >= indicators.ema50
          ? `EMA-20 berada di atas EMA-50 dengan struktur harga menguji area resisten ${indicators.resistance.toLocaleString()}.`
          : `EMA-20 masih di bawah EMA-50; harga berkonsolidasi di dekat support ${indicators.support.toLocaleString()}.`,
      summaryEn:
        indicators.ema20 >= indicators.ema50
          ? `EMA-20 holds above EMA-50 with price structure probing resistance near ${indicators.resistance.toLocaleString()}.`
          : `EMA-20 remains below EMA-50; price is consolidating near support at ${indicators.support.toLocaleString()}.`,
    },
    {
      agent: "MOMENTUM-X",
      role: "Oscillator & Flow Agent",
      score: momentumScore,
      bias: momentumScore >= 58 ? "BULLISH" : momentumScore <= 42 ? "BEARISH" : "NEUTRAL",
      summaryId: `RSI-14 tercatat di ${indicators.rsi14} dengan histogram MACD ${indicators.macdHist >= 0 ? "positif" : "negatif"} (${indicators.macdHist}).`,
      summaryEn: `RSI-14 prints at ${indicators.rsi14} alongside a ${indicators.macdHist >= 0 ? "positive" : "negative"} MACD histogram (${indicators.macdHist}).`,
    },
    {
      agent: "AEGIS-RISK",
      role: "Volatility & Guardrail Agent",
      score: riskScore,
      bias: riskScore >= 58 ? "BULLISH" : riskScore <= 42 ? "BEARISH" : "NEUTRAL",
      summaryId: `ATR-14 sebesar ${indicators.atr14.toLocaleString()} (${volatilityPct.toFixed(2)}% dari harga), volatilitas terukur untuk eksekusi bertahap.`,
      summaryEn: `ATR-14 stands at ${indicators.atr14.toLocaleString()} (${volatilityPct.toFixed(2)}% of price), keeping volatility bounded for staged entries.`,
    },
    {
      agent: "LIQUIDITY-PULSE",
      role: "Volume & Smart Money Agent",
      score: volumeScore,
      bias: volumeScore >= 58 ? "BULLISH" : volumeScore <= 42 ? "BEARISH" : "NEUTRAL",
      summaryId: `Rasio volume saat ini ${indicators.volumeRatio}x rata-rata 20 bar, menandakan ${indicators.volumeRatio >= 1.1 ? "akumulasi aktif" : "likuiditas normal"}.`,
      summaryEn: `Current volume ratio is ${indicators.volumeRatio}x the 20-bar average, signaling ${indicators.volumeRatio >= 1.1 ? "active participation" : "steady liquidity"}.`,
    },
  ];

  const isBull = signal === "STRONG BUY" || signal === "BUY" || signal === "HOLD";
  const atr = Math.max(indicators.atr14, last.close * 0.012);
  const entryLow = roundPrice(last.close - atr * 0.35, isIdr);
  const entryHigh = roundPrice(last.close + atr * 0.15, isIdr);
  const stopLoss = roundPrice(isBull ? last.close - atr * 1.45 : last.close + atr * 1.45, isIdr);
  const takeProfit1 = roundPrice(isBull ? last.close + atr * 1.9 : last.close - atr * 1.9, isIdr);
  const takeProfit2 = roundPrice(isBull ? last.close + atr * 3.1 : last.close - atr * 3.1, isIdr);
  const risk = Math.max(Math.abs(last.close - stopLoss), 0.0001);
  const reward = Math.abs(takeProfit1 - last.close);

  const jobId =
    customJobId ??
    `JOB-${meta.symbol.replace(/[^A-Z0-9]/g, "")}-${Date.now().toString(36).toUpperCase()}`;

  return {
    jobId,
    symbol: meta.symbol,
    name: meta.name,
    market: meta.market,
    currency: meta.currency,
    sector: meta.sector,
    timeframe,
    price: last.close,
    change,
    changePct,
    high24h: Math.max(...candles.slice(-8).map((c) => c.high)),
    low24h: Math.min(...candles.slice(-8).map((c) => c.low)),
    volume: last.volume,
    signal,
    confidence,
    aiScore,
    dataSource,
    updatedAt: new Date().toISOString(),
    candles,
    indicators,
    agents,
    setup: {
      entryLow,
      entryHigh,
      takeProfit1,
      takeProfit2,
      stopLoss,
      riskRewardRatio: Number((reward / risk).toFixed(2)),
      suggestedAllocationPct: aiScore >= 75 ? 15 : aiScore >= 60 ? 10 : 5,
    },
  };
}

export async function getMarketOverview(symbols: string[]): Promise<MarketOverviewItem[]> {
  const results = await Promise.all(
    symbols.map(async (sym) => {
      const { candles, source } = await fetchCandlesFromYahoo(sym, "1M");
      const analysis = buildAnalysisResult(sym, "1M", candles, source);
      return {
        symbol: analysis.symbol,
        name: analysis.name,
        market: analysis.market,
        currency: analysis.currency,
        sector: analysis.sector,
        price: analysis.price,
        changePct: analysis.changePct,
        signal: analysis.signal,
        confidence: analysis.confidence,
        sparkline: candles.slice(-20).map((c) => c.close),
        dataSource: source,
      };
    })
  );
  return results;
}
