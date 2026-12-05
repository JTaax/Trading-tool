import React, { useState } from 'react';
import { strat5Data } from './data/strat5SummaryData';
import { Header, TabId } from './components/Header';
import { SynthesisView } from './components/SynthesisView';
import { VariantMatrixView } from './components/VariantMatrixView';
import { EquityChart } from './components/EquityChart';
import { ExitAnalysisView } from './components/ExitAnalysisView';
import { FiltersTimingView } from './components/FiltersTimingView';
import { TradeLogView } from './components/TradeLogView';
import { AiDiagnosticView } from './components/AiDiagnosticView';
import { parseBacktestCsv } from './utils/csvParser';
import { Strat5Summary } from './types/strat5';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('synthesis');
  const [currentSummary, setCurrentSummary] = useState<Strat5Summary>(strat5Data);
  const [isCustomDataset, setIsCustomDataset] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const variants = currentSummary.variants;
  const bestVariant = variants[0] || strat5Data.variants[0];
  const worstVariant = variants[variants.length - 1] || strat5Data.variants[strat5Data.variants.length - 1];

  const [selectedVariantName, setSelectedVariantName] = useState<string>(bestVariant.name);
  const [chartVariants, setChartVariants] = useState<string[]>([
    bestVariant.name,
    variants[1]?.name || bestVariant.name,
    worstVariant.name,
  ]);

  const activeVariantObj = variants.find((v) => v.name === selectedVariantName) || bestVariant;

  const handleUploadCsv = (file: File) => {
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = parseBacktestCsv(text, file.name);
        setCurrentSummary(parsed);
        setIsCustomDataset(true);
        if (parsed.variants.length > 0) {
          setSelectedVariantName(parsed.variants[0].name);
          setChartVariants(parsed.variants.slice(0, 4).map((v) => v.name));
        }
        setActiveTab('synthesis');
      } catch (err: any) {
        console.error('Error parsing uploaded CSV:', err);
        setUploadError(err?.message || "Erreur lors de l'analyse du fichier CSV.");
      }
    };
    reader.readAsText(file);
  };

  const handleResetDataset = () => {
    setCurrentSummary(strat5Data);
    setIsCustomDataset(false);
    setSelectedVariantName('E20|R2|S8|T2');
    setChartVariants(['E20|R2|S8|T2', 'E20|R2|S8|A2', 'E20|R2|S8|T3', 'E20|R2|S8|R']);
    setUploadError(null);
    setActiveTab('synthesis');
  };

  const handleSelectForChart = (variantName: string) => {
    setSelectedVariantName(variantName);
    if (!chartVariants.includes(variantName)) {
      setChartVariants((prev) => [...prev, variantName]);
    }
    setActiveTab('equity');
  };

  const handleToggleChartVariant = (name: string) => {
    setChartVariants((prev) => {
      if (prev.includes(name)) {
        if (prev.length <= 1) return prev; // Keep at least one
        return prev.filter((v) => v !== name);
      }
      return [...prev, name];
    });
  };

  const handleExportReport = () => {
    const report = {
      title: "Rapport d'Analyse Quantitative Strat 5",
      generatedAt: new Date().toISOString(),
      dataset: {
        totalTrades: strat5Data.totalRows,
        uniqueTradingDays: strat5Data.totalDays,
        dateRange: strat5Data.dateRange,
        variantsCount: variants.length,
      },
      keyFindings: {
        bestVariant: {
          name: bestVariant.name,
          pnlPips: bestVariant.totalPnl,
          winRate: `${bestVariant.winRate}%`,
          profitFactor: bestVariant.profitFactor,
          maxDrawdown: `${bestVariant.maxDrawdown} pips`,
          calmarRatio: bestVariant.calmar,
        },
        worstVariant: {
          name: worstVariant.name,
          pnlPips: worstVariant.totalPnl,
          winRate: `${worstVariant.winRate}%`,
          maxDrawdown: `${worstVariant.maxDrawdown} pips`,
        },
        winRateParadox: "Les variantes brutes (R) perdent plus de 1000 pips malgré 48% de win rate, tandis que T2 génère +1540 pips avec 28.4% de win rate grâce à 748 sorties Break-Even (SL_BE).",
        stopLossInsight: "Le Stop Loss à 8 pips surclasse le Stop Loss à 10 pips sur 100% des configurations.",
      },
      allVariantsRanking: variants.map((v, idx) => ({
        rank: idx + 1,
        name: v.name,
        pnl: v.totalPnl,
        winRate: `${v.winRate}%`,
        profitFactor: v.profitFactor,
        maxDrawdown: v.maxDrawdown,
        calmar: v.calmar,
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport_quant_strat5_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Bar Contract (1 row, 3 zones) */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onExportReport={handleExportReport}
        onUploadCsv={handleUploadCsv}
        onResetDataset={handleResetDataset}
        isCustomDataset={isCustomDataset}
        totalTradesCount={currentSummary.totalRows}
        totalDaysCount={currentSummary.totalDays}
      />

      {/* Upload Error Banner */}
      {uploadError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-xs text-rose-300 flex items-center justify-between">
            <span>{uploadError}</span>
            <button
              onClick={() => setUploadError(null)}
              className="text-rose-400 hover:text-white underline ml-4 cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'synthesis' && (
          <SynthesisView
            bestVariant={bestVariant}
            worstVariant={worstVariant}
            onSelectTab={setActiveTab}
            onInspectVariant={(vName) => {
              setSelectedVariantName(vName);
              setActiveTab('exits');
            }}
          />
        )}

        {activeTab === 'matrix' && (
          <VariantMatrixView
            variants={variants}
            onSelectForChart={handleSelectForChart}
          />
        )}

        {activeTab === 'equity' && (
          <EquityChart
            variants={variants}
            selectedVariantNames={chartVariants}
            onToggleVariant={handleToggleChartVariant}
            onSetVariants={setChartVariants}
          />
        )}

        {activeTab === 'exits' && (
          <ExitAnalysisView
            variants={variants}
            selectedVariantName={selectedVariantName}
            onSelectVariant={setSelectedVariantName}
          />
        )}

        {activeTab === 'filters' && (
          <FiltersTimingView
            variant={activeVariantObj}
          />
        )}

        {activeTab === 'trades' && (
          <TradeLogView
            variants={variants}
            initialVariant={selectedVariantName}
          />
        )}

        {activeTab === 'ai' && (
          <AiDiagnosticView
            selectedVariant={activeVariantObj}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400">Strat5 Quant Lab</span>
            <span>·</span>
            <span>Dataset : {isCustomDataset ? 'Fichier personnalisé importé' : 'strat5_trades.csv'} ({currentSummary.totalRows.toLocaleString('fr-FR')} lignes)</span>
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            Période {currentSummary.dateRange.start} à {currentSummary.dateRange.end} · {currentSummary.totalDays} séances d'exécution
          </div>
        </div>
      </footer>
    </div>
  );
}
