import { RawTrade } from '../types/strat5';

let cachedTrades: RawTrade[] | null = null;
let isLoadingPromise: Promise<RawTrade[]> | null = null;

export async function loadRawTrades(): Promise<RawTrade[]> {
  if (cachedTrades) return cachedTrades;
  if (isLoadingPromise) return isLoadingPromise;

  isLoadingPromise = (async () => {
    try {
      const res = await fetch('/assets/aistudio/strat5_trades_9bda21a6.csv');
      if (!res.ok) {
        throw new Error(`Failed to load CSV: ${res.statusText}`);
      }
      const text = await res.text();
      const lines = text.trim().split('\n');
      
      const trades: RawTrade[] = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        const p = line.split(';');
        if (p.length < 14) continue;

        trades.push({
          variant: p[0],
          day: p[1],
          side: p[2] as 'LONG' | 'SHORT',
          rangePips: parseFloat(p[3]),
          extPips: parseFloat(p[4]),
          stopPips: parseFloat(p[5]),
          exit: p[6],
          pnlPips: parseFloat(p[7]),
          bars: parseInt(p[8], 10),
          entryT: parseFloat(p[9]),
          tEma: parseInt(p[10], 10),
          tMom: parseInt(p[11], 10),
          alEma: parseInt(p[12], 10),
          alMom: parseInt(p[13], 10),
        });
      }

      cachedTrades = trades;
      return trades;
    } catch (err) {
      console.error('Error loading trades CSV:', err);
      return [];
    }
  })();

  return isLoadingPromise;
}

export function formatEntryTime(entryT: number): string {
  const wholeHour = Math.floor(entryT);
  const minutes = Math.round((entryT - wholeHour) * 60);
  return `${wholeHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}
