import { Strat5Summary, VariantStats, EquityPoint } from '../types/strat5';

export function parseBacktestCsv(text: string, filename?: string): Strat5Summary {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) {
    throw new Error("Le fichier CSV est vide ou ne contient pas d'en-tête.");
  }

  // Detect delimiter (; or ,)
  const headerLine = lines[0];
  const delim = headerLine.includes(';') ? ';' : ',';
  const headers = headerLine.split(delim).map(h => h.trim().toLowerCase());

  // Find column indices
  const getCol = (names: string[]): number => {
    for (const name of names) {
      const idx = headers.indexOf(name.toLowerCase());
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const vIdx = getCol(['variant', 'variante', 'strat']);
  const dayIdx = getCol(['day', 'date', 'jour']);
  const sideIdx = getCol(['side', 'direction', 'type']);
  const rangeIdx = getCol(['rangepips', 'range']);
  const extIdx = getCol(['extpips', 'ext', 'extension']);
  const stopIdx = getCol(['stoppips', 'stop', 'sl']);
  const exitIdx = getCol(['exit', 'sortie', 'exitreason']);
  const pnlIdx = getCol(['pnlpips', 'pnl', 'profit', 'gain']);
  const barsIdx = getCol(['bars', 'duree', 'duration']);
  const entryTIdx = getCol(['entryt', 'entrytime', 'time', 'heure']);
  const tEmaIdx = getCol(['tema']);
  const tMomIdx = getCol(['tmom']);
  const alEmaIdx = getCol(['alema']);
  const alMomIdx = getCol(['almom']);

  if (vIdx === -1 || pnlIdx === -1) {
    throw new Error("Colonnes obligatoires manquantes : 'variant' et 'pnlPips' introuvables.");
  }

  const variantsMap: Record<string, any> = {};
  const allDaysSet = new Set<string>();
  const allDays: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const parts = line.split(delim);
    if (parts.length <= Math.max(vIdx, pnlIdx)) continue;

    const v = parts[vIdx]?.trim();
    if (!v) continue;

    const day = (dayIdx !== -1 && parts[dayIdx]) ? parts[dayIdx].trim() : `Jour_${i}`;
    const side = (sideIdx !== -1 && parts[sideIdx]) ? parts[sideIdx].trim().toUpperCase() : 'LONG';
    const range = rangeIdx !== -1 ? parseFloat(parts[rangeIdx]) || 0 : 0;
    const ext = extIdx !== -1 ? parseFloat(parts[extIdx]) || 0 : 0;
    const stop = stopIdx !== -1 ? parseFloat(parts[stopIdx]) || 0 : 0;
    const exit = exitIdx !== -1 ? parts[exitIdx]?.trim() || 'SL' : 'SL';
    const pnl = parseFloat(parts[pnlIdx]) || 0;
    const bars = barsIdx !== -1 ? parseInt(parts[barsIdx], 10) || 0 : 0;
    const entryT = entryTIdx !== -1 ? parseFloat(parts[entryTIdx]) || 0 : 0;
    const tEma = tEmaIdx !== -1 ? parseInt(parts[tEmaIdx], 10) || 0 : 0;
    const tMom = tMomIdx !== -1 ? parseInt(parts[tMomIdx], 10) || 0 : 0;
    const alEma = alEmaIdx !== -1 ? parseInt(parts[alEmaIdx], 10) || 0 : 0;
    const alMom = alMomIdx !== -1 ? parseInt(parts[alMomIdx], 10) || 0 : 0;

    if (!allDaysSet.has(day)) {
      allDaysSet.add(day);
      allDays.push(day);
    }

    if (!variantsMap[v]) {
      const vParts = v.split('|');
      variantsMap[v] = {
        name: v,
        entry: vParts[0] || 'E20',
        risk: vParts[1] || 'R2',
        stopSize: vParts[2] || (stop > 0 ? `S${Math.round(stop)}` : 'S8'),
        management: vParts[3] || 'M',
        trades: 0,
        totalPnl: 0,
        wins: 0,
        losses: 0,
        ties: 0,
        grossProfit: 0,
        grossLoss: 0,
        maxWin: -Infinity,
        maxLoss: Infinity,
        totalBars: 0,
        maxDrawdown: 0,
        peak: 0,
        cumPnl: 0,
        equityCurve: [],
        byYear: {},
        exits: {},
        sides: { LONG: { count: 0, pnl: 0, wins: 0 }, SHORT: { count: 0, pnl: 0, wins: 0 } },
        hours: {},
        tEmaStats: {},
        tMomStats: {},
        alEmaStats: {},
        alMomStats: {}
      };
    }

    const s = variantsMap[v];
    s.trades++;
    s.totalPnl += pnl;
    s.cumPnl += pnl;
    if (s.cumPnl > s.peak) s.peak = s.cumPnl;
    const curDD = s.peak - s.cumPnl;
    if (curDD > s.maxDrawdown) s.maxDrawdown = curDD;

    if (pnl > 0) { s.wins++; s.grossProfit += pnl; }
    else if (pnl < 0) { s.losses++; s.grossLoss += Math.abs(pnl); }
    else { s.ties++; }

    s.maxWin = Math.max(s.maxWin, pnl);
    s.maxLoss = Math.min(s.maxLoss, pnl);
    s.totalBars += bars;

    s.exits[exit] = s.exits[exit] || { count: 0, pnl: 0, wins: 0 };
    s.exits[exit].count++;
    s.exits[exit].pnl += pnl;
    if (pnl > 0) s.exits[exit].wins++;

    const year = day.slice(0, 4);
    if (!s.byYear[year]) s.byYear[year] = { trades: 0, pnl: 0, wins: 0 };
    s.byYear[year].trades++;
    s.byYear[year].pnl += pnl;
    if (pnl > 0) s.byYear[year].wins++;

    if (s.sides[side]) {
      s.sides[side].count++;
      s.sides[side].pnl += pnl;
      if (pnl > 0) s.sides[side].wins++;
    }

    const hKey = entryT.toString();
    if (!s.hours[hKey]) s.hours[hKey] = { hour: entryT, count: 0, pnl: 0, wins: 0 };
    s.hours[hKey].count++;
    s.hours[hKey].pnl += pnl;
    if (pnl > 0) s.hours[hKey].wins++;

    // Downsample equity curve to avoid memory issues (max ~350 points per variant)
    if (s.trades % 4 === 0 || s.trades === 1) {
      s.equityCurve.push({
        tradeIndex: s.trades,
        day: day,
        cumPnl: Math.round(s.cumPnl * 10) / 10,
        drawdown: Math.round(curDD * 10) / 10
      });
    }
  }

  allDays.sort();

  const variantsList: VariantStats[] = Object.values(variantsMap).map(v => {
    const winRate = Number(((v.wins / v.trades) * 100).toFixed(1));
    const pf = v.grossLoss > 0 ? Number((v.grossProfit / v.grossLoss).toFixed(2)) : 999;
    const avgPnl = Number((v.totalPnl / v.trades).toFixed(2));
    const avgBars = Number((v.totalBars / v.trades).toFixed(1));
    const calmar = Number((v.totalPnl / (v.maxDrawdown || 1)).toFixed(2));
    const avgWin = v.wins > 0 ? Number((v.grossProfit / v.wins).toFixed(2)) : 0;
    const avgLoss = v.losses > 0 ? Number((v.grossLoss / v.losses).toFixed(2)) : 0;
    const payoffRatio = avgLoss > 0 ? Number((avgWin / avgLoss).toFixed(2)) : 0;

    for (const y in v.byYear) {
      v.byYear[y].pnl = Math.round(v.byYear[y].pnl * 10) / 10;
      v.byYear[y].winRate = Number(((v.byYear[y].wins / v.byYear[y].trades) * 100).toFixed(1));
    }

    for (const ex in v.exits) {
      v.exits[ex].pnl = Math.round(v.exits[ex].pnl * 10) / 10;
      v.exits[ex].winRate = Number(((v.exits[ex].wins / v.exits[ex].count) * 100).toFixed(1));
      v.exits[ex].avg = Number((v.exits[ex].pnl / v.exits[ex].count).toFixed(2));
    }

    for (const sd in v.sides) {
      v.sides[sd].pnl = Math.round(v.sides[sd].pnl * 10) / 10;
      v.sides[sd].winRate = v.sides[sd].count > 0 ? Number(((v.sides[sd].wins / v.sides[sd].count) * 100).toFixed(1)) : 0;
      v.sides[sd].avg = v.sides[sd].count > 0 ? Number((v.sides[sd].pnl / v.sides[sd].count).toFixed(2)) : 0;
    }

    return {
      ...v,
      totalPnl: Math.round(v.totalPnl * 10) / 10,
      grossProfit: Math.round(v.grossProfit * 10) / 10,
      grossLoss: Math.round(v.grossLoss * 10) / 10,
      maxDrawdown: Math.round(v.maxDrawdown * 10) / 10,
      winRate,
      profitFactor: pf,
      avgPnl,
      avgBars,
      calmar,
      avgWin,
      avgLoss,
      payoffRatio
    };
  });

  variantsList.sort((a, b) => b.totalPnl - a.totalPnl);

  return {
    generatedAt: new Date().toISOString(),
    totalRows: lines.length - 1,
    totalDays: allDays.length,
    dateRange: {
      start: allDays[0] || 'N/A',
      end: allDays[allDays.length - 1] || 'N/A'
    },
    variants: variantsList
  };
}
