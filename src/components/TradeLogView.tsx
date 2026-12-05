import React, { useState, useEffect, useMemo } from 'react';
import { RawTrade, VariantStats } from '../types/strat5';
import { loadRawTrades, formatEntryTime } from '../utils/tradeLoader';
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  ArrowUpRight, 
  ArrowDownRight,
  SlidersHorizontal,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface TradeLogViewProps {
  variants: VariantStats[];
  initialVariant?: string;
}

export const TradeLogView: React.FC<TradeLogViewProps> = ({
  variants,
  initialVariant = 'E20|R2|S8|T2',
}) => {
  const [allTrades, setAllTrades] = useState<RawTrade[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [selectedVariant, setSelectedVariant] = useState<string>(initialVariant);
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedSide, setSelectedSide] = useState<'ALL' | 'LONG' | 'SHORT'>('ALL');
  const [selectedExit, setSelectedExit] = useState<string>('ALL');
  const [outcomeFilter, setOutcomeFilter] = useState<'ALL' | 'WIN' | 'BE' | 'LOSS'>('ALL');
  const [searchDate, setSearchDate] = useState<string>('');

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 50;

  useEffect(() => {
    let mounted = true;
    loadRawTrades().then((data) => {
      if (mounted) {
        setAllTrades(data);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredTrades = useMemo(() => {
    return allTrades.filter((t) => {
      if (selectedVariant !== 'ALL' && t.variant !== selectedVariant) return false;
      if (selectedYear !== 'ALL' && !t.day.startsWith(selectedYear)) return false;
      if (selectedSide !== 'ALL' && t.side !== selectedSide) return false;
      if (selectedExit !== 'ALL' && t.exit !== selectedExit) return false;
      if (outcomeFilter === 'WIN' && t.pnlPips <= 0) return false;
      if (outcomeFilter === 'BE' && (t.pnlPips > 0 || t.pnlPips < -2)) return false;
      if (outcomeFilter === 'LOSS' && t.pnlPips >= -2) return false;
      if (searchDate && !t.day.includes(searchDate)) return false;
      return true;
    });
  }, [allTrades, selectedVariant, selectedYear, selectedSide, selectedExit, outcomeFilter, searchDate]);

  const totalPages = Math.max(1, Math.ceil(filteredTrades.length / pageSize));
  const displayedTrades = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTrades.slice(start, start + pageSize);
  }, [filteredTrades, currentPage]);

  // Aggregate stats for filtered trades
  const stats = useMemo(() => {
    let pnl = 0;
    let wins = 0;
    filteredTrades.forEach((t) => {
      pnl += t.pnlPips;
      if (t.pnlPips > 0) wins++;
    });
    const count = filteredTrades.length;
    return {
      count,
      pnl: Math.round(pnl * 10) / 10,
      winRate: count > 0 ? Number(((wins / count) * 100).toFixed(1)) : 0,
      avg: count > 0 ? Number((pnl / count).toFixed(2)) : 0,
    };
  }, [filteredTrades]);

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedVariant, selectedYear, selectedSide, selectedExit, outcomeFilter, searchDate]);

  return (
    <div className="space-y-6">
      {/* Title & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Journal d'Exécution des Trades
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Explorateur exhaustif des 34 536 exécutions réelles du fichier strat5_trades.csv.
          </p>
        </div>

        {/* Date search input */}
        <div className="relative w-full md:w-56">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Filtrer par date (ex: 2024-05)..."
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-emerald-500 font-mono"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs">
        {/* Variant */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">VARIANTE</label>
          <select
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 font-mono text-xs focus:border-emerald-500"
          >
            <option value="ALL">Toutes les variantes</option>
            {variants.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        {/* Year */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">ANNÉE</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 font-mono text-xs focus:border-emerald-500"
          >
            <option value="ALL">Toutes les années (2015-2026)</option>
            {['2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Side */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">SENS</label>
          <select
            value={selectedSide}
            onChange={(e) => setSelectedSide(e.target.value as any)}
            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 font-mono text-xs focus:border-emerald-500"
          >
            <option value="ALL">LONG & SHORT</option>
            <option value="LONG">LONG uniquement</option>
            <option value="SHORT">SHORT uniquement</option>
          </select>
        </div>

        {/* Exit Type */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">TYPE DE SORTIE</label>
          <select
            value={selectedExit}
            onChange={(e) => setSelectedExit(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 font-mono text-xs focus:border-emerald-500"
          >
            <option value="ALL">Tous les types</option>
            <option value="TP">TP (Take Profit)</option>
            <option value="SL_MOITIE">SL_MOITIE (Moitié)</option>
            <option value="SL_BE">SL_BE (Break-Even)</option>
            <option value="SL_75">SL_75 (Trailing 75%)</option>
            <option value="TP_OPPOSE">TP_OPPOSE (Signal inverse)</option>
            <option value="SL">SL (Stop Plein)</option>
            <option value="EOD">EOD (Fin de journée)</option>
          </select>
        </div>

        {/* Outcome */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">RÉSULTAT</label>
          <select
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value as any)}
            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 font-mono text-xs focus:border-emerald-500"
          >
            <option value="ALL">Tous les trades</option>
            <option value="WIN">Gagnants (&gt; 0 pips)</option>
            <option value="BE">Break-Even / Neutres (-2p à 0p)</option>
            <option value="LOSS">Pertes pleines (&lt; -2 pips)</option>
          </select>
        </div>
      </div>

      {/* Summary KPI Strip for Current Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-950/80 border border-slate-800 rounded-xl text-xs font-mono">
        <div className="flex items-center gap-6">
          <div>
            <span className="text-slate-400 mr-2">Trades filtrés :</span>
            <span className="font-bold text-white">{stats.count.toLocaleString('fr-FR')}</span>
          </div>
          <div>
            <span className="text-slate-400 mr-2">PnL net sélection :</span>
            <span className={`font-bold ${stats.pnl > 0 ? 'text-emerald-400' : stats.pnl < 0 ? 'text-rose-400' : 'text-slate-200'}`}>
              {stats.pnl > 0 ? `+${stats.pnl.toLocaleString('fr-FR')}` : stats.pnl.toLocaleString('fr-FR')} pips
            </span>
          </div>
          <div>
            <span className="text-slate-400 mr-2">Win Rate :</span>
            <span className="font-bold text-white">{stats.winRate}%</span>
          </div>
          <div>
            <span className="text-slate-400 mr-2">Moyenne :</span>
            <span className={`font-bold ${stats.avg > 0 ? 'text-emerald-400' : 'text-slate-300'}`}>
              {stats.avg > 0 ? `+${stats.avg}` : stats.avg} p/trade
            </span>
          </div>
        </div>

        {/* Pagination controls top */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-[11px]">
            Page {currentPage} sur {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-slate-300" />
          </button>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 text-slate-300" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
            <span className="text-xs font-mono">Chargement des 34 536 trades en mémoire...</span>
          </div>
        ) : displayedTrades.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            Aucun trade ne correspond aux filtres sélectionnés.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300 font-mono">
              <thead className="bg-slate-950 text-[11px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Heure</th>
                  <th className="py-2.5 px-3">Sens</th>
                  <th className="py-2.5 px-3">Variante</th>
                  <th className="py-2.5 px-3 text-right">Range</th>
                  <th className="py-2.5 px-3 text-right">Ext</th>
                  <th className="py-2.5 px-3">Sortie</th>
                  <th className="py-2.5 px-3 text-right">Résultat (PnL)</th>
                  <th className="py-2.5 px-3 text-right">Durée</th>
                  <th className="py-2.5 px-3 text-center">Filtres (EMA / Mom)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {displayedTrades.map((t, idx) => {
                  const isWin = t.pnlPips > 0;
                  const isBe = t.pnlPips <= 0 && t.pnlPips >= -2;
                  const isLoss = t.pnlPips < -2;

                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 px-3 text-slate-200">
                        {t.day}
                      </td>

                      <td className="py-2.5 px-3 text-slate-400">
                        {formatEntryTime(t.entryT)}
                      </td>

                      <td className="py-2.5 px-3">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          t.side === 'LONG'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {t.side}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-slate-300 text-[11px]">
                        {t.variant}
                      </td>

                      <td className="py-2.5 px-3 text-right text-slate-400">
                        {t.rangePips} p
                      </td>

                      <td className="py-2.5 px-3 text-right text-slate-400">
                        {t.extPips} p
                      </td>

                      <td className="py-2.5 px-3">
                        <span className={`text-[11px] font-bold ${
                          t.exit.includes('TP') || t.exit.includes('MOITIE')
                            ? 'text-emerald-400'
                            : t.exit.includes('BE')
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }`}>
                          {t.exit}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right font-bold tabular-nums">
                        <span className={
                          isWin ? 'text-emerald-400' : isBe ? 'text-amber-300' : 'text-rose-400'
                        }>
                          {t.pnlPips > 0 ? `+${t.pnlPips.toFixed(2)}` : t.pnlPips.toFixed(2)} p
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right text-slate-400">
                        {t.bars} bars
                      </td>

                      <td className="py-2.5 px-3 text-center text-[10px] text-slate-400">
                        <span>tE:{t.tEma}</span> · <span>tM:{t.tMom}</span> · <span>alM:{t.alMom}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination controls bottom */}
      <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
        <div>
          Affichage des trades {(currentPage - 1) * pageSize + 1} à {Math.min(filteredTrades.length, currentPage * pageSize)} sur {filteredTrades.length.toLocaleString('fr-FR')}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            Précédent
          </button>
          <span>Page {currentPage} / {totalPages}</span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            Suivant
          </button>
        </div>
      </div>
    </div>
  );
};
