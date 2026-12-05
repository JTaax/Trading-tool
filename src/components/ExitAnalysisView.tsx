import React, { useState } from 'react';
import { VariantStats } from '../types/strat5';
import { STRATEGY_GLOSSARY } from '../data/strategyGlossary';
import { 
  ShieldCheck, 
  ShieldAlert, 
  HelpCircle, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  PieChart
} from 'lucide-react';

interface ExitAnalysisViewProps {
  variants: VariantStats[];
  selectedVariantName: string;
  onSelectVariant: (name: string) => void;
}

export const ExitAnalysisView: React.FC<ExitAnalysisViewProps> = ({
  variants,
  selectedVariantName,
  onSelectVariant,
}) => {
  const currentVariant = variants.find((v) => v.name === selectedVariantName) || variants[0];
  const rawVariant = variants.find((v) => v.name === 'E20|R2|S8|R') || variants[22];

  // Calculate percentages and statistics
  const exitRows = Object.keys(currentVariant.exits).map((code) => {
    const data = currentVariant.exits[code];
    const pct = ((data.count / currentVariant.trades) * 100).toFixed(1);
    const meta = STRATEGY_GLOSSARY.exitTypes.find((e) => e.code === code);

    return {
      code,
      name: meta?.frenchName || code,
      description: meta?.description || '',
      count: data.count,
      pct,
      pnl: data.pnl,
      avg: data.avg,
      winRate: data.winRate,
    };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-8">
      {/* Title & Explanatory Kicker */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Analyse Approfondie des Règles de Sortie & Trade Management
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Comprendre pourquoi la coupure précoce en Break-Even transforme une stratégie perdante en machine à cash.
          </p>
        </div>

        {/* Variant selector dropdown */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 font-mono">Variante observée :</label>
          <select
            value={selectedVariantName}
            onChange={(e) => onSelectVariant(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-1.5 font-mono focus:outline-hidden focus:border-emerald-500"
          >
            {variants.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} ({v.totalPnl > 0 ? `+${v.totalPnl}p` : `${v.totalPnl}p`})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* The Core Mathematical Secret Card (BreakEven Saving) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 border border-emerald-500/30 rounded-xl p-6 lg:p-8">
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">
              Le Secret Mathématique de la Stratégie
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Comment le Stop Break-Even (SL_BE) Sauve +5 984 Pips de Capital
          </h3>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Dans la variante optimale <span className="font-mono text-emerald-300 font-semibold">{currentVariant.name}</span>, exactement <span className="text-white font-bold">748 positions</span> sur 1 439 (soit <span className="text-white font-bold">52.0%</span> de tous les trades !) se clôturent en <span className="font-mono text-amber-300 font-semibold">SL_BE</span> avec une perte infime de <span className="font-mono text-white font-semibold">-1.00 pip</span> (couverture du spread).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800">
            <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
              <div className="text-[11px] text-slate-400">Sorties en SL_BE (T2)</div>
              <div className="text-lg font-bold font-mono text-amber-300 mt-0.5">
                748 trades
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Coût total : <span className="font-mono text-rose-300">-748 pips</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
              <div className="text-[11px] text-slate-400">Si Stop Plein (SL -9p)</div>
              <div className="text-lg font-bold font-mono text-rose-400 mt-0.5">
                -6 732 pips
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Coût sans la règle BE
              </div>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-lg border border-emerald-500/40">
              <div className="text-[11px] text-emerald-400 font-semibold">Économie Nette Générée</div>
              <div className="text-lg font-bold font-mono text-emerald-400 mt-0.5">
                +5 984 pips
              </div>
              <div className="text-[11px] text-emerald-300/80 mt-1">
                Pertes évitées grâce au BE
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exit Breakdown Table for Current Variant */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>Décomposition des Sorties pour : </span>
            <span className="font-mono text-emerald-400">{currentVariant.name}</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Total : {currentVariant.trades} trades
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-[11px] font-mono uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Code Sortie</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3 text-right">Volume</th>
                <th className="py-3 px-3 text-right">% du Total</th>
                <th className="py-3 px-3 text-right">PnL Cumulé</th>
                <th className="py-3 px-3 text-right">Moy / Trade</th>
                <th className="py-3 px-4 text-right">Taux Gain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {exitRows.map((ex) => {
                const isPositive = ex.pnl > 0;
                const isBe = ex.code === 'SL_BE';

                return (
                  <tr key={ex.code} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        isPositive ? 'bg-emerald-400' : isBe ? 'bg-amber-400' : 'bg-rose-400'
                      }`} />
                      <span>{ex.code}</span>
                    </td>

                    <td className="py-3 px-3 font-sans text-slate-300">
                      {ex.name}
                    </td>

                    <td className="py-3 px-3 text-right text-slate-200">
                      {ex.count}
                    </td>

                    <td className="py-3 px-3 text-right text-slate-400">
                      {ex.pct}%
                    </td>

                    <td className="py-3 px-3 text-right font-bold">
                      <span className={isPositive ? 'text-emerald-400' : isBe ? 'text-amber-300' : 'text-rose-400'}>
                        {isPositive ? `+${ex.pnl}` : ex.pnl} p
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <span className={ex.avg > 0 ? 'text-emerald-400' : 'text-slate-300'}>
                        {ex.avg > 0 ? `+${ex.avg}` : ex.avg} p
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right font-sans text-slate-300">
                      {ex.winRate}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Head-to-Head Comparison: T2 (Managed) vs Raw R (Unmanaged) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-base font-bold text-white mb-2">
          Comparaison Directe : Gestion Dynamique (T2) vs Approche Naïve (Raw R)
        </h3>
        <p className="text-xs text-slate-400 mb-6">
          Pourquoi la stratégie sans gestion de trade (Raw) perd 689 pips alors que l'entrée est identique.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Managed T2 */}
          <div className="p-5 bg-slate-950 rounded-xl border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                E20|R2|S8|T2 (Gestion Active)
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400">+1 540.4 pips</span>
            </div>
            
            <p className="text-xs text-slate-300 leading-relaxed">
              La gestion active autorise des sorties diversifiées. Quand le marché hésite, il sort en BE (-1p). Quand le marché explose, il encaisse via SL_MOITIE (+6.7p) ou laisse courir avec SL_75.
            </p>

            <div className="space-y-1.5 text-xs font-mono pt-2 border-t border-slate-800">
              <div className="flex justify-between text-slate-400">
                <span>SL Plein (-9p) :</span>
                <span className="text-slate-200">267 trades (18.6%)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>SL Break-Even (-1p) :</span>
                <span className="text-amber-300">748 trades (52.0%)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Gains Sécurisés (SL_MOITIE/TP) :</span>
                <span className="text-emerald-400">408 trades (28.4%)</span>
              </div>
            </div>
          </div>

          {/* Raw R */}
          <div className="p-5 bg-slate-950 rounded-xl border border-rose-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded">
                E20|R2|S8|R (Brut / Binaire)
              </span>
              <span className="text-xs font-mono font-bold text-rose-400">-689.4 pips</span>
            </div>
            
            <p className="text-xs text-slate-300 leading-relaxed">
              L'approche naïve n'a que deux issues possibles : TP fixe ou Stop plein. Les faux départs se transforment tous en pertes maximales de -9.00 pips.
            </p>

            <div className="space-y-1.5 text-xs font-mono pt-2 border-t border-slate-800">
              <div className="flex justify-between text-slate-400">
                <span>SL Plein (-9p) :</span>
                <span className="text-rose-400 font-bold">776 trades (53.9%)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>SL Break-Even (-1p) :</span>
                <span className="text-slate-400">0 trade (Non implémenté)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>TP Touchés :</span>
                <span className="text-slate-200">620 trades (43.1%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
