import React, { useState, useMemo } from 'react';
import { VariantStats } from '../types/strat5';
import { 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  TrendingUp, 
  Search, 
  Filter,
  CheckCircle2,
  XCircle,
  ExternalLink
} from 'lucide-react';

interface VariantMatrixViewProps {
  variants: VariantStats[];
  onSelectForChart: (variantName: string) => void;
}

type SortField = 
  | 'totalPnl' 
  | 'winRate' 
  | 'profitFactor' 
  | 'maxDrawdown' 
  | 'calmar' 
  | 'avgPnl' 
  | 'payoffRatio';

export const VariantMatrixView: React.FC<VariantMatrixViewProps> = ({
  variants,
  onSelectForChart
}) => {
  const [stopFilter, setStopFilter] = useState<'ALL' | 'S8' | 'S10'>('ALL');
  const [mgmtFilter, setMgmtFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('totalPnl');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [selectedVariantModal, setSelectedVariantModal] = useState<VariantStats | null>(null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const filteredVariants = useMemo(() => {
    return variants.filter((v) => {
      if (stopFilter !== 'ALL' && v.stopSize !== stopFilter) return false;
      if (mgmtFilter !== 'ALL') {
        if (mgmtFilter === 'T' && !v.management.startsWith('T')) return false;
        if (mgmtFilter === 'A' && !v.management.startsWith('A')) return false;
        if (mgmtFilter === 'BE' && !v.management.startsWith('BE')) return false;
        if (mgmtFilter === 'G' && v.management !== 'G') return false;
        if (mgmtFilter === 'R' && v.management !== 'R') return false;
      }
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        if (!v.name.toLowerCase().includes(query) && !v.management.toLowerCase().includes(query)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (sortAsc) return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });
  }, [variants, stopFilter, mgmtFilter, searchTerm, sortField, sortAsc]);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-slate-500 opacity-60" />;
    }
    return sortAsc ? (
      <ArrowUp className="w-3 h-3 text-emerald-400" />
    ) : (
      <ArrowDown className="w-3 h-3 text-emerald-400" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Title & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Matrice Quantitative des 24 Variantes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Classement interactif sur l'historique complet (1 439 séances par variante).
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher une variante..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/70 border border-slate-800 rounded-lg">
        {/* Stop Filter */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-400 mr-1 text-[11px] font-mono">STOP LOSS :</span>
          {(['ALL', 'S8', 'S10'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStopFilter(s)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                stopFilter === s
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {s === 'ALL' ? 'Tous (24)' : s === 'S8' ? 'S8 (8 pips)' : 'S10 (10 pips)'}
            </button>
          ))}
        </div>

        {/* Management Filter */}
        <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
          <span className="text-slate-400 mr-1 text-[11px] font-mono">GESTION :</span>
          {[
            { id: 'ALL', label: 'Toutes' },
            { id: 'T', label: 'Trailing (T2/T3)' },
            { id: 'BE', label: 'Break-Even (BE)' },
            { id: 'A', label: 'Agressif (A2/A3)' },
            { id: 'G', label: 'Géré (G)' },
            { id: 'R', label: 'Brut (R)' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMgmtFilter(m.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mgmtFilter === m.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">Rang & Variante</th>
                <th className="py-3 px-3 font-semibold">Stop</th>
                <th className="py-3 px-3 font-semibold">Règle</th>
                
                <th 
                  onClick={() => handleSort('totalPnl')} 
                  className="py-3 px-3 font-semibold text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>PnL Total</span>
                    {renderSortIcon('totalPnl')}
                  </div>
                </th>

                <th 
                  onClick={() => handleSort('winRate')} 
                  className="py-3 px-3 font-semibold text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Win Rate</span>
                    {renderSortIcon('winRate')}
                  </div>
                </th>

                <th 
                  onClick={() => handleSort('profitFactor')} 
                  className="py-3 px-3 font-semibold text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Profit Factor</span>
                    {renderSortIcon('profitFactor')}
                  </div>
                </th>

                <th 
                  onClick={() => handleSort('maxDrawdown')} 
                  className="py-3 px-3 font-semibold text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Max DD</span>
                    {renderSortIcon('maxDrawdown')}
                  </div>
                </th>

                <th 
                  onClick={() => handleSort('calmar')} 
                  className="py-3 px-3 font-semibold text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Calmar (PnL/DD)</span>
                    {renderSortIcon('calmar')}
                  </div>
                </th>

                <th 
                  onClick={() => handleSort('avgPnl')} 
                  className="py-3 px-3 font-semibold text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Moy / Trade</span>
                    {renderSortIcon('avgPnl')}
                  </div>
                </th>

                <th 
                  onClick={() => handleSort('payoffRatio')} 
                  className="py-3 px-3 font-semibold text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Payoff Ratio</span>
                    {renderSortIcon('payoffRatio')}
                  </div>
                </th>

                <th className="py-3 px-4 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredVariants.map((v, index) => {
                const isProfitable = v.totalPnl > 0;
                const isTop1 = v.name === 'E20|R2|S8|T2';

                return (
                  <tr 
                    key={v.name}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      isTop1 ? 'bg-emerald-950/20' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-sans">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 text-[11px] font-mono ${
                          index < 3 ? 'text-emerald-400 font-bold' : 'text-slate-400'
                        }`}>
                          #{index + 1}
                        </span>
                        <span className="font-mono font-semibold text-white">
                          {v.name}
                        </span>
                        {isTop1 && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded font-sans">
                            Optimal
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-300">
                      {v.stopSize}
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-300">
                      {v.management}
                    </td>

                    <td className="py-3 px-3 text-right font-semibold tabular-nums">
                      <span className={isProfitable ? 'text-emerald-400' : 'text-rose-400'}>
                        {isProfitable ? `+${v.totalPnl.toLocaleString('fr-FR')}` : v.totalPnl.toLocaleString('fr-FR')} p
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right text-slate-200 tabular-nums font-sans">
                      <span className={v.winRate > 40 && !isProfitable ? 'text-amber-400 font-semibold' : ''}>
                        {v.winRate}%
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right tabular-nums">
                      <span className={v.profitFactor >= 1.4 ? 'text-emerald-400 font-bold' : v.profitFactor >= 1.1 ? 'text-slate-200' : 'text-rose-400'}>
                        {v.profitFactor}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right text-slate-300 tabular-nums">
                      {v.maxDrawdown} p
                    </td>

                    <td className="py-3 px-3 text-right tabular-nums">
                      <span className={v.calmar >= 15 ? 'text-emerald-400 font-bold' : v.calmar >= 5 ? 'text-slate-200' : 'text-slate-400'}>
                        {v.calmar}x
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right tabular-nums">
                      <span className={v.avgPnl > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {v.avgPnl > 0 ? `+${v.avgPnl}` : v.avgPnl} p
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right text-slate-300 tabular-nums">
                      {v.payoffRatio}
                    </td>

                    <td className="py-3 px-4 text-center font-sans">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedVariantModal(v)}
                          className="px-2 py-1 text-[11px] text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors cursor-pointer"
                        >
                          Détails
                        </button>
                        <button
                          onClick={() => onSelectForChart(v.name)}
                          className="px-2 py-1 text-[11px] text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 rounded transition-colors cursor-pointer flex items-center gap-1"
                          title="Tracer sur le graphique d'équité"
                        >
                          <span>Équité</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Variant Details Modal */}
      {selectedVariantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono text-emerald-400">Fiche Technique Variante</span>
                <h3 className="text-xl font-bold font-mono text-white mt-0.5">
                  {selectedVariantModal.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedVariantModal(null)}
                className="text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
              >
                Fermer
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <div className="text-slate-400">PnL Net</div>
                <div className="text-base font-bold font-mono text-emerald-400 mt-0.5">
                  {selectedVariantModal.totalPnl > 0 ? `+${selectedVariantModal.totalPnl}` : selectedVariantModal.totalPnl} pips
                </div>
              </div>
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <div className="text-slate-400">Profit Factor</div>
                <div className="text-base font-bold font-mono text-white mt-0.5">
                  {selectedVariantModal.profitFactor}
                </div>
              </div>
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <div className="text-slate-400">Win Rate</div>
                <div className="text-base font-bold font-mono text-white mt-0.5">
                  {selectedVariantModal.winRate}% ({selectedVariantModal.wins}W / {selectedVariantModal.losses}L)
                </div>
              </div>
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <div className="text-slate-400">Max Drawdown</div>
                <div className="text-base font-bold font-mono text-rose-400 mt-0.5">
                  {selectedVariantModal.maxDrawdown} pips
                </div>
              </div>
            </div>

            {/* Directional Balance (LONG vs SHORT) */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Répartition par Direction (LONG vs SHORT)
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 bg-slate-950 rounded border border-slate-800">
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>LONG ({selectedVariantModal.sides.LONG.count} trades)</span>
                    <span className="text-emerald-400">{selectedVariantModal.sides.LONG.winRate}% win</span>
                  </div>
                  <div className="text-base font-bold text-white">
                    {selectedVariantModal.sides.LONG.pnl > 0 ? `+${selectedVariantModal.sides.LONG.pnl}` : selectedVariantModal.sides.LONG.pnl} pips
                  </div>
                </div>
                <div className="p-3 bg-slate-950 rounded border border-slate-800">
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>SHORT ({selectedVariantModal.sides.SHORT.count} trades)</span>
                    <span className="text-emerald-400">{selectedVariantModal.sides.SHORT.winRate}% win</span>
                  </div>
                  <div className="text-base font-bold text-white">
                    {selectedVariantModal.sides.SHORT.pnl > 0 ? `+${selectedVariantModal.sides.SHORT.pnl}` : selectedVariantModal.sides.SHORT.pnl} pips
                  </div>
                </div>
              </div>
            </div>

            {/* Yearly Breakdown */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Régularité Annuelle (2015 - 2026)
              </h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 text-xs font-mono">
                {Object.keys(selectedVariantModal.byYear).sort().map((year) => {
                  const y = selectedVariantModal.byYear[year];
                  const isPositive = y.pnl > 0;
                  return (
                    <div key={year} className="p-2 bg-slate-950 rounded border border-slate-800/80">
                      <div className="text-slate-400 text-[11px]">{year}</div>
                      <div className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPositive ? `+${y.pnl}` : y.pnl} p
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {y.winRate}% win ({y.trades}t)
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Exit Breakdown for this variant */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Répartition des Types de Sorties
              </h4>
              <div className="space-y-1.5 font-mono text-xs">
                {Object.keys(selectedVariantModal.exits).map((ex) => {
                  const item = selectedVariantModal.exits[ex];
                  return (
                    <div key={ex} className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800">
                      <span className="font-semibold text-slate-200">{ex}</span>
                      <div className="flex items-center gap-4 text-right">
                        <span className="text-slate-400">{item.count} trades</span>
                        <span className={`w-20 font-bold ${item.pnl > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {item.pnl > 0 ? `+${item.pnl}` : item.pnl} p
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => {
                  onSelectForChart(selectedVariantModal.name);
                  setSelectedVariantModal(null);
                }}
                className="px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors cursor-pointer"
              >
                Tracer cette variante sur la courbe d'équité
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
