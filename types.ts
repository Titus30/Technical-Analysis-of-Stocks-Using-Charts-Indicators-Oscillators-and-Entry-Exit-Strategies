
export type TechnicalTool = 
  | 'Candlestick Patterns'
  | 'Trendlines'
  | 'Support & Resistance'
  | 'Moving Averages (SMA, EMA)'
  | 'Bollinger Bands'
  | 'MACD'
  | 'RSI'
  | 'ADX';

export type RiskTolerance = 'Conservative' | 'Moderate' | 'Aggressive';

export interface StockOverview {
  sectorBackground: string;
  priceTrendSummary: string;
}

export interface ToolAnalysis {
  toolName: string;
  interpretation: 'Bullish' | 'Bearish' | 'Neutral' | 'Reversal';
  justification: string;
}

export interface CombinedAnalysis {
  signalConvergence: string;
  confirmationPoints: string;
  potentialTrend: string;
}

export interface EntryExitStrategy {
  entryPoint: string;
  stopLoss: string;
  takeProfit: string;
  rationale: string;
  riskMitigation: string;
}

export interface Conclusion {
  summary: string;
  strategicOutlook: string;
}

export interface PortfolioAsset {
  ticker: string;
  allocation: number; // Percentage
  rationale: string;
}

export interface PortfolioRecommendation {
  portfolioRationale: string;
  assets: PortfolioAsset[];
}

export interface AnalysisReport {
  stockOverview: StockOverview;
  toolBasedAnalysis: ToolAnalysis[];
  combinedAnalysis: CombinedAnalysis;
  entryExitStrategy: EntryExitStrategy;
  conclusion: Conclusion;
  portfolioRecommendation: PortfolioRecommendation;
}

export interface ChartData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  sma20: number;
  sma50: number;
}
