export interface SideStat {
  count: number;
  pnl: number;
  wins: number;
  winRate: number;
  avg: number;
}

export interface FilterStat {
  count: number;
  pnl: number;
  wins: number;
}

export interface EquityPoint {
  tradeIndex: number;
  day: string;
  cumPnl: number;
  drawdown: number;
}

export interface ExitStat {
  count: number;
  pnl: number;
  wins: number;
  winRate: number;
  avg: number;
}

export interface YearStat {
  trades: number;
  pnl: number;
  wins: number;
  winRate: number;
}

export interface HourStat {
  hour: number;
  count: number;
  pnl: number;
  wins: number;
}

export interface VariantStats {
  name: string;
  entry: string;
  risk: string;
  stopSize: string;
  management: string;
  trades: number;
  totalPnl: number;
  wins: number;
  losses: number;
  ties: number;
  winRate: number;
  profitFactor: number;
  maxDrawdown: number;
  calmar: number;
  avgPnl: number;
  avgBars: number;
  avgWin: number;
  avgLoss: number;
  payoffRatio: number;
  grossProfit: number;
  grossLoss: number;
  maxWin: number;
  maxLoss: number;
  equityCurve: EquityPoint[];
  byYear: Record<string, YearStat>;
  exits: Record<string, ExitStat>;
  sides: {
    LONG: SideStat;
    SHORT: SideStat;
  };
  hours: Record<string, HourStat>;
  tEmaStats: Record<string, FilterStat>;
  tMomStats: Record<string, FilterStat>;
  alEmaStats: Record<string, FilterStat>;
  alMomStats: Record<string, FilterStat>;
}

export interface Strat5Summary {
  generatedAt: string;
  totalRows: number;
  totalDays: number;
  dateRange: {
    start: string;
    end: string;
  };
  variants: VariantStats[];
}

export interface RawTrade {
  variant: string;
  day: string;
  side: 'LONG' | 'SHORT';
  rangePips: number;
  extPips: number;
  stopPips: number;
  exit: string;
  pnlPips: number;
  bars: number;
  entryT: number;
  tEma: number;
  tMom: number;
  alEma: number;
  alMom: number;
}
