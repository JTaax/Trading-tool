import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  ShieldAlert, 
  Clock, 
  FileSpreadsheet, 
  Sparkles, 
  BookOpen,
  Download
} from 'lucide-react';

import { Upload, RotateCcw, FolderArchive } from 'lucide-react';

export type TabId = 
  | 'synthesis' 
  | 'matrix' 
  | 'equity' 
  | 'exits' 
  | 'filters' 
  | 'trades' 
  | 'ai';

interface HeaderProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  onExportReport: () => void;
  onUploadCsv: (file: File) => void;
  onResetDataset: () => void;
  isCustomDataset: boolean;
  totalTradesCount: number;
  totalDaysCount: number;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  setActiveTab, 
  onExportReport,
  onUploadCsv,
  onResetDataset,
  isCustomDataset,
  totalTradesCount,
  totalDaysCount
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadCsv(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'synthesis', label: 'Synthèse & Explications', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'matrix', label: 'Matrice des Variantes', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'equity', label: 'Courbes d\'Équité & DD', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'exits', label: 'Gestion des Sorties', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'filters', label: 'Filtres & Horaires', icon: <Clock className="w-4 h-4" /> },
    { id: 'trades', label: 'Journal des Trades', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'ai', label: 'Diagnostic IA', icon: <Sparkles className="w-4 h-4" /> },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Zone 1: Brand title & subtitle */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold font-mono text-sm">
              S5
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                Strat5 Quant Lab
                {isCustomDataset && (
                  <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded font-normal">
                    Fichier Importé
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400 hidden sm:block">
                {totalTradesCount.toLocaleString('fr-FR')} trades · {totalDaysCount} séances
              </div>
            </div>
          </div>

          {/* Zone 2: Navigation tabs */}
          <nav className="hidden lg:flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800/80">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              title="Importer n'importe quel fichier backtest CSV"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Importer CSV</span>
            </button>

            {isCustomDataset && (
              <button
                onClick={onResetDataset}
                className="flex items-center gap-1 px-2 py-1.5 text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                title="Revenir aux données officielles de Strat 5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Strat 5</span>
              </button>
            )}

            <a
              href="/strat5-quant-app.zip"
              download="strat5-quant-app.zip"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              title="Télécharger l'intégralité du code source (ZIP complet)"
            >
              <FolderArchive className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Code ZIP</span>
            </a>

            <button
              onClick={onExportReport}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              title="Exporter la synthèse quantitative complète en format JSON"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span className="hidden sm:inline">Rapport</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet scrollable tab bar */}
        <div className="flex lg:hidden overflow-x-auto py-2 gap-1.5 border-t border-slate-800/60 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
