import React, { useState } from 'react';
import { VariantStats, HourStat, FilterStat } from '../types/strat5';
import { 
  Clock, 
  TrendingUp, 
  Activity, 
  CheckCircle, 
  AlertOctagon,
  Sliders,
  Layers
} from 'lucide-react';

interface FiltersTimingViewProps {
  variant: VariantStats;
}

export const FiltersTimingView: React.FC<FiltersTimingViewProps> = ({ variant }) => {
  const [selectedFilterTab, setSelectedFilterTab] = useState<'hours' | 'indicators' | 'range'>('hours');

  // Convert hour map to sorted array
  const hoursArray = Object.keys(variant.hours)
    .map((k) => {
      const h = variant.hours[k];
      const hourFloat = parseFloat(k);
      const wholeHour = Math.floor(hourFloat);
      const minutes = Math.round((hourFloat - wholeHour) * 60);
      const timeStr = `${wholeHour.toString().padStart(2, '0')}h${minutes.toString().padStart(2, '0')}`;
      const avg = h.count > 0 ? Number((h.pnl / h.count).toFixed(2)) : 0;
      const winRate = h.count > 0 ? Number(((h.wins / h.count) * 100).toFixed(1)) : 0;

      return {
        key: k,
        hourFloat,
        label: timeStr,
        count: h.count,
        pnl: Math.round(h.pnl * 10) / 10,
        wins: h.wins,
        avg,
        winRate,
      };
    })
    .sort((a, b) => a.hourFloat - b.hourFloat);

  const maxHourPnl = Math.max(...hoursArray.map((h) => Math.abs(h.pnl)), 100);

  return (
    <div className="space-y-8">
      {/* Title & Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Analyse des Filtres de Marché & Optimisation Temporelle
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Étude d'impact des heures d'entrée, des filtres EMA/Momentum et de la volatilité pour la variante {variant.name}.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg text-xs">
          <button
            onClick={() => setSelectedFilterTab('hours')}
            className={`px-3 py-1 font-medium rounded transition-colors cursor-pointer ${
              selectedFilterTab === 'hours'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Créneaux Horaires
          </button>
          <button
            onClick={() => setSelectedFilterTab('indicators')}
            className={`px-3 py-1 font-medium rounded transition-colors cursor-pointer ${
              selectedFilterTab === 'indicators'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Filtres EMA & Momentum
          </button>
          <button
            onClick={() => setSelectedFilterTab('range')}
            className={`px-3 py-1 font-medium rounded transition-colors cursor-pointer ${
              selectedFilterTab === 'range'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Range & Volatilité
          </button>
        </div>
      </div>

      {/* View 1: Hours / Timing Breakdown */}
      {selectedFilterTab === 'hours' && (
        <div className="space-y-6">
          {/* Highlights Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-900 border border-emerald-500/30 rounded-xl">
              <div className="text-xs font-mono text-emerald-400 mb-1">
                Créneau d'Or Absolu
              </div>
              <div className="text-xl font-bold font-mono text-white">
                12h30 (12.5)
              </div>
              <div className="text-xs text-slate-300 mt-2 space-y-0.5 font-mono">
                <div>PnL : <span className="text-emerald-400 font-bold">+354.4 pips</span></div>
                <div>Espérance : <span className="text-emerald-400 font-bold">+5.14 p/trade</span></div>
                <div>Win Rate : <span className="text-white">47.8%</span> (69 trades)</div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 border border-emerald-500/30 rounded-xl">
              <div className="text-xs font-mono text-emerald-400 mb-1">
                2ème Meilleur Créneau
              </div>
              <div className="text-xl font-bold font-mono text-white">
                14h00 (14.0)
              </div>
              <div className="text-xs text-slate-300 mt-2 space-y-0.5 font-mono">
                <div>PnL : <span className="text-emerald-400 font-bold">+155.7 pips</span></div>
                <div>Espérance : <span className="text-emerald-400 font-bold">+4.45 p/trade</span></div>
                <div>Win Rate : <span className="text-white">48.6%</span> (35 trades)</div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 border border-rose-500/30 rounded-xl">
              <div className="text-xs font-mono text-rose-400 mb-1">
                Créneau Toxique Principal
              </div>
              <div className="text-xl font-bold font-mono text-white">
                13h00 (13.0)
              </div>
              <div className="text-xs text-slate-300 mt-2 space-y-0.5 font-mono">
                <div>PnL : <span className="text-rose-400 font-bold">-44.3 pips</span></div>
                <div>Espérance : <span className="text-rose-400 font-bold">-1.13 p/trade</span></div>
                <div>Win Rate : <span className="text-slate-400">15.4%</span> (39 trades)</div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 border border-rose-500/30 rounded-xl">
              <div className="text-xs font-mono text-rose-400 mb-1">
                Créneau Toxique de Clôture
              </div>
              <div className="text-xl font-bold font-mono text-white">
                15h30 (15.5)
              </div>
              <div className="text-xs text-slate-300 mt-2 space-y-0.5 font-mono">
                <div>PnL : <span className="text-rose-400 font-bold">-39.9 pips</span></div>
                <div>Espérance : <span className="text-rose-400 font-bold">-1.48 p/trade</span></div>
                <div>Win Rate : <span className="text-slate-400">22.2%</span> (27 trades)</div>
              </div>
            </div>
          </div>

          {/* Hourly Bar Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-1">
              Distribution du PnL Cumulé par Heure d'Entrée (en Pips)
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Barres vertes : créneaux rentables · Barres rouges : créneaux destructeurs de valeur.
            </p>

            <div className="space-y-2 font-mono text-xs">
              {hoursArray.map((item) => {
                const isPositive = item.pnl > 0;
                const barWidth = Math.min(100, Math.max(2, (Math.abs(item.pnl) / maxHourPnl) * 100));

                return (
                  <div key={item.key} className="flex items-center gap-3 py-1 group hover:bg-slate-800/40 px-2 rounded">
                    <span className="w-14 shrink-0 text-slate-300 font-semibold">
                      {item.label}
                    </span>

                    {/* Bar visualization */}
                    <div className="flex-1 flex items-center h-5 bg-slate-950 rounded overflow-hidden relative">
                      {/* Center line */}
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-800" />
                      
                      {isPositive ? (
                        <div
                          className="h-full bg-emerald-500/80 rounded-r transition-all group-hover:bg-emerald-400"
                          style={{
                            marginLeft: '50%',
                            width: `${(barWidth / 2)}%`,
                          }}
                        />
                      ) : (
                        <div
                          className="h-full bg-rose-500/80 rounded-l transition-all group-hover:bg-rose-400"
                          style={{
                            marginRight: '50%',
                            marginLeft: `${50 - (barWidth / 2)}%`,
                            width: `${(barWidth / 2)}%`,
                          }}
                        />
                      )}
                    </div>

                    {/* Values */}
                    <div className="w-24 text-right font-bold tabular-nums">
                      <span className={isPositive ? 'text-emerald-400' : 'text-rose-400'}>
                        {isPositive ? `+${item.pnl}` : item.pnl} p
                      </span>
                    </div>

                    <div className="w-20 text-right text-slate-400 text-[11px] tabular-nums">
                      {item.count} trades
                    </div>

                    <div className="w-20 text-right text-slate-300 text-[11px] tabular-nums">
                      {item.winRate}% win
                    </div>

                    <div className="w-24 text-right text-emerald-400/90 text-[11px] tabular-nums font-bold">
                      {item.avg > 0 ? `+${item.avg}` : item.avg} p/t
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Indicators (EMA & Momentum) */}
      {selectedFilterTab === 'indicators' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Alignment Momentum (alMom) */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  Filtre alMom (Alignment Momentum)
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Le filtre de momentum le plus déterminant de la stratégie : lorsque le momentum de la bougie est aligné avec la direction d'extension (+1), la rentabilité par trade bondit de <span className="text-emerald-400 font-bold">+60%</span>.
              </p>

              <div className="space-y-3 font-mono text-xs pt-2">
                <div className="p-3 bg-slate-950 rounded-lg border border-emerald-500/30">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-emerald-400">alMom = 1 (Momentum Aligné)</span>
                    <span className="text-emerald-400 font-bold">+575.5 pips</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>386 trades (32.1% win rate)</span>
                    <span className="font-bold text-white">+1.49 pips / trade</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-300">alMom = -1 (Contre-Momentum)</span>
                    <span className="text-slate-300 font-bold">+973.9 pips</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>1 052 trades (27.0% win rate)</span>
                    <span className="font-bold text-slate-300">+0.93 pips / trade</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Trend EMA (tEma) */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <h3 className="text-base font-bold text-white">
                  Filtre tEma (Trend EMA de Tendance)
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Positionnement par rapport à la moyenne mobile exponentielle. Les entrées avec tendance nette (+1 ou -1) sont massivement gagnantes, tandis que les marchés indécis (tEma = 0) créent des pertes systématiques.
              </p>

              <div className="space-y-3 font-mono text-xs pt-2">
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-emerald-400">tEma = 1 (Tendance Haussière)</span>
                    <span className="text-emerald-400 font-bold">+861.2 pips</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>714 trades (28.6% win rate)</span>
                    <span className="font-bold text-white">+1.21 pips / trade</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-emerald-400">tEma = -1 (Tendance Baissière)</span>
                    <span className="text-emerald-400 font-bold">+683.1 pips</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>722 trades (28.1% win rate)</span>
                    <span className="font-bold text-white">+0.95 pips / trade</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-rose-500/30">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-rose-400">tEma = 0 (Neutre / Plat)</span>
                    <span className="text-rose-400 font-bold">-3.9 pips</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>3 trades seulement</span>
                    <span className="font-bold text-rose-400">-1.30 pips / trade</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View 3: Range & Volatility Buckets */}
      {selectedFilterTab === 'range' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-white mb-1">
              Impact de la Volatilité (rangePips & extPips)
            </h3>
            <p className="text-xs text-slate-400">
              Corrélation directe entre la taille du range initial et l'espérance de gain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase">
                Range de Session : [20 - 30 Pips] (Idéal)
              </h4>
              <p className="text-xs text-slate-300">
                Sur les journées où le range d'entrée est large (20 à 30 pips), le momentum est fort et propre.
              </p>
              <div className="space-y-1 text-xs font-mono pt-2 border-t border-slate-800">
                <div className="flex justify-between text-slate-400">
                  <span>Trades :</span>
                  <span className="text-white">582 trades (40.4%)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Gain Cumulé :</span>
                  <span className="text-emerald-400 font-bold">+1 032.6 pips (67% du profit total !)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Moyenne par Trade :</span>
                  <span className="text-emerald-400 font-bold">+1.77 pips / trade</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase">
                Range Étroit : [10 - 20 Pips] (Moins dynamique)
              </h4>
              <p className="text-xs text-slate-300">
                Dans les séances à range comprimé, le marché est plus propice aux faux départs et retours à Break-Even.
              </p>
              <div className="space-y-1 text-xs font-mono pt-2 border-t border-slate-800">
                <div className="flex justify-between text-slate-400">
                  <span>Trades :</span>
                  <span className="text-white">857 trades (59.6%)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Gain Cumulé :</span>
                  <span className="text-slate-200">+507.8 pips</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Moyenne par Trade :</span>
                  <span className="text-slate-300">+0.59 pips / trade</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
