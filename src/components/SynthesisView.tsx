import React, { useState } from 'react';
import { 
  VariantStats 
} from '../types/strat5';
import { STRATEGY_GLOSSARY, StrategyInsight } from '../data/strategyGlossary';
import { 
  TrendingUp, 
  AlertTriangle, 
  ShieldCheck, 
  Clock, 
  Scale, 
  ArrowRight,
  Zap,
  CheckCircle2,
  ChevronRight,
  Target
} from 'lucide-react';

interface SynthesisViewProps {
  bestVariant: VariantStats;
  worstVariant: VariantStats;
  onSelectTab: (tab: any) => void;
  onInspectVariant: (variantName: string) => void;
}

export const SynthesisView: React.FC<SynthesisViewProps> = ({
  bestVariant,
  worstVariant,
  onSelectTab,
  onInspectVariant
}) => {
  const [selectedInsightId, setSelectedInsightId] = useState<string>('winrate-paradox');

  const selectedInsight = STRATEGY_GLOSSARY.insights.find(i => i.id === selectedInsightId) 
    || STRATEGY_GLOSSARY.insights[0];

  return (
    <div className="space-y-8">
      {/* Hero Executive Synthesis */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 lg:p-8">
        <div className="max-w-3xl">
          <div className="text-xs uppercase tracking-wider text-emerald-400 font-mono mb-2">
            Rapport Exécutif d'Analyse Quant · Strat 5
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-4">
            Analyse et Explication Complète du Backtest Strat 5
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Ce backtest institutionnel compile <span className="text-white font-semibold">34 536 trades</span> exécutés sur <span className="text-white font-semibold">1 439 séances réelles</span> (2015 - 2026). 
            Il compare 24 variantes de gestion de position sur une même règle d'entrée systématique. L'analyse révèle des conclusions capitales sur l'impact de la gestion de trade face au piège du simple taux de réussite.
          </p>
        </div>

        {/* Core KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div className="bg-slate-950/70 p-4 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400 mb-1">Variante Optimale</div>
            <div className="text-lg font-bold font-mono text-emerald-400 truncate">
              {bestVariant.name}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Trailing stop activé à +2 pips
            </div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400 mb-1">Profit Net Cumulé</div>
            <div className="text-lg font-bold font-mono text-emerald-400">
              +{bestVariant.totalPnl.toLocaleString('fr-FR')} pips
            </div>
            <div className="text-xs text-emerald-500/80 mt-1">
              Profit Factor : {bestVariant.profitFactor}
            </div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400 mb-1">Drawdown Max (12 ans)</div>
            <div className="text-lg font-bold font-mono text-slate-200">
              {bestVariant.maxDrawdown} pips
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Ratio Rendement/DD : <span className="text-emerald-400 font-mono font-medium">{bestVariant.calmar}x</span>
            </div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-lg border border-slate-800/80">
            <div className="text-xs text-slate-400 mb-1">Pire Variante (Raw S10)</div>
            <div className="text-lg font-bold font-mono text-rose-400">
              {worstVariant.totalPnl.toLocaleString('fr-FR')} pips
            </div>
            <div className="text-xs text-rose-400/80 mt-1">
              Malgré un Win Rate de 48% !
            </div>
          </div>
        </div>
      </div>

      {/* The 5 Key Insights Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Les 5 Découvertes Clés de l'Analyse
            </h2>
            <p className="text-xs text-slate-400">
              Cliquez sur un enseignement pour afficher son diagnostic quantitatif et ses implications.
            </p>
          </div>
        </div>

        {/* Insight Selector Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {STRATEGY_GLOSSARY.insights.map((insight) => {
            const isSelected = insight.id === selectedInsightId;
            return (
              <button
                key={insight.id}
                onClick={() => setSelectedInsightId(insight.id)}
                className={`text-left p-3 rounded-lg border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 border-emerald-500/50 shadow-xs'
                    : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-[11px] font-mono uppercase ${isSelected ? 'text-emerald-400 font-semibold' : 'text-slate-400'}`}>
                    {insight.category}
                  </span>
                  {isSelected && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className={`text-xs font-semibold line-clamp-2 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {insight.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Insight Detail Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-4">
              <div>
                <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
                  Diagnostic #{selectedInsight.category}
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {selectedInsight.title}
                </h3>
                <p className="text-sm font-medium text-emerald-300/90 mt-1">
                  {selectedInsight.summary}
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                {selectedInsight.details.map((paragraph, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-2" />
                    <span>{paragraph}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Metrics highlight sidebar */}
            <div className="lg:w-80 shrink-0 bg-slate-950 p-5 rounded-lg border border-slate-800/80 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-slate-400 mb-3 uppercase tracking-wider">
                  Preuves Chiffrées
                </div>
                <div className="space-y-3">
                  {selectedInsight.metrics.map((m, idx) => (
                    <div key={idx} className="p-2.5 rounded bg-slate-900 border border-slate-800">
                      <div className="text-[11px] text-slate-400">{m.label}</div>
                      <div className="text-lg font-bold font-mono text-white mt-0.5">
                        {m.value}
                      </div>
                      {m.badge && (
                        <div className="text-[10px] text-emerald-400 font-medium mt-1">
                          {m.badge}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400">
                Source : extraction brute de 34 536 lignes de backtest
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Anatomy of Strat 5 & Rules Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Nomenclature */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Scale className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-white">
              Décodage de la Nomenclature des Variantes
            </h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Chaque identifiant de variante (ex. <span className="font-mono text-emerald-300">E20|R2|S8|T2</span>) combine 4 modules d'exécution :
          </p>

          <div className="space-y-3">
            {STRATEGY_GLOSSARY.variantNomenclature.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded text-[11px]">
                    {item.code}
                  </span>
                  <span className="font-semibold text-slate-200">
                    {item.label}
                  </span>
                </div>
                <div className="text-slate-400 leading-relaxed pl-1">
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Exit Rules Explanation */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Types de Sortie & Leur Rôle dans la Performance
            </h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            La clé de la rentabilité ne réside pas dans l'entrée, mais dans les mécanismes de clôture :
          </p>

          <div className="space-y-2.5">
            {STRATEGY_GLOSSARY.exitTypes.map((exit, idx) => (
              <div key={idx} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
                <div className="font-mono text-xs font-bold w-20 shrink-0 text-slate-300">
                  {exit.code}
                </div>
                <div className="flex-1 text-xs">
                  <div className="font-medium text-slate-200 mb-0.5">
                    {exit.frenchName}
                  </div>
                  <div className="text-slate-400">
                    {exit.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Plan for Production */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-900/90 border border-emerald-500/30 rounded-xl p-6 lg:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono font-semibold uppercase text-emerald-400">
                Recommandation Opérationnelle
              </span>
            </div>
            <h3 className="text-xl font-bold text-white">
              Configuration de Référence Conseillée : E20|R2|S8|T2
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Pour une exploitation réelle, déployer la variante <span className="font-mono text-white font-semibold">T2</span> avec un Stop Loss initial calibré à <span className="font-mono text-white font-semibold">8 pips</span>, un seuil de sécurisation dynamique à <span className="font-mono text-white font-semibold">+2 pips</span>, et un filtre d'exclusion des créneaux de 13h00 et 15h30.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            <button
              onClick={() => onSelectTab('matrix')}
              className="px-4 py-2.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>Voir la Matrice des 24 Variantes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onSelectTab('ai')}
              className="px-4 py-2.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center gap-2 cursor-pointer border border-slate-700 whitespace-nowrap"
            >
              <span>Poser une question à l'IA</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
