export type Timeframe = "1D" | "1W" | "1M" | "3M" | "1Y";

export type SignalType = "STRONG BUY" | "BUY" | "HOLD" | "SELL" | "STRONG SELL";

export interface CandlePoint {
  time: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20?: number;
  ema50?: number;
}

export interface TickerMeta {
  symbol: string;
  name: string;
  market: "IDX" | "US" | "CRYPTO" | "INDEX";
  currency: "IDR" | "USD";
  sector: string;
}

export interface TechnicalIndicators {
  rsi14: number;
  macd: number;
  macdSignal: number;
  macdHist: number;
  ema20: number;
  ema50: number;
  bbUpper: number;
  bbMiddle: number;
  bbLower: number;
  atr14: number;
  support: number;
  resistance: number;
  volumeRatio: number;
}

export interface AgentVerdict {
  agent: string;
  role: string;
  score: number; // 0 - 100
  bias: "BULLISH" | "NEUTRAL" | "BEARISH";
  summaryId: string;
  summaryEn: string;
}

export interface TradeSetup {
  entryLow: number;
  entryHigh: number;
  takeProfit1: number;
  takeProfit2: number;
  stopLoss: number;
  riskRewardRatio: number;
  suggestedAllocationPct: number;
}

export interface AnalysisResult {
  jobId: string;
  symbol: string;
  name: string;
  market: "IDX" | "US" | "CRYPTO" | "INDEX";
  currency: "IDR" | "USD";
  sector: string;
  timeframe: Timeframe;
  price: number;
  change: number;
  changePct: number;
  high24h: number;
  low24h: number;
  volume: number;
  signal: SignalType;
  confidence: number; // 0 - 100
  aiScore: number; // 0 - 100
  dataSource: "LIVE_YAHOO" | "QUANT_SIM";
  updatedAt: string;
  candles: CandlePoint[];
  indicators: TechnicalIndicators;
  agents: AgentVerdict[];
  setup: TradeSetup;
}

export interface MarketOverviewItem {
  symbol: string;
  name: string;
  market: "IDX" | "US" | "CRYPTO" | "INDEX";
  currency: "IDR" | "USD";
  sector: string;
  price: number;
  changePct: number;
  signal: SignalType;
  confidence: number;
  sparkline: number[];
  dataSource: "LIVE_YAHOO" | "QUANT_SIM";
}

export interface PositionItem {
  id: string;
  symbol: string;
  name: string;
  currency: "IDR" | "USD";
  side: "LONG" | "SHORT";
  qty: number;
  entryPrice: number;
  currentPrice: number;
  takeProfit: number;
  stopLoss: number;
  openedAt: string;
  signal: SignalType;
}

export interface HistoryItem {
  id: string;
  jobId?: string;
  symbol: string;
  name: string;
  currency: "IDR" | "USD";
  action: "BUY" | "SELL" | "ANALYZE";
  entryPrice: number;
  exitPrice?: number;
  qty?: number;
  pnl?: number;
  pnlPct?: number;
  signal: SignalType;
  confidence: number;
  timestamp: string;
  status: "CLOSED_WIN" | "CLOSED_LOSS" | "ANALYZED";
}
