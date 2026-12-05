import React, { useState } from 'react';
import { VariantStats } from '../types/strat5';
import { 
  Sparkles, 
  Send, 
  Loader2, 
  MessageSquare, 
  BrainCircuit, 
  HelpCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface AiDiagnosticViewProps {
  selectedVariant: VariantStats;
}

const PRESET_QUESTIONS = [
  "Pourquoi la variante E20|R2|S8|T2 surperforme-t-elle toutes les autres ?",
  "Explique en détail le paradoxe du win rate : pourquoi 48% perd de l'argent et 28% en gagne ?",
  "Pourquoi le Stop Loss à 8 pips (S8) est-il systématiquement supérieur au Stop à 10 pips (S10) ?",
  "Quel est le rôle exact des sorties SL_BE (-1 pip) et pourquoi sont-elles la clé du système ?",
  "Quels sont les créneaux horaires à absolument filtrer pour maximiser le Sharpe ?",
  "Quelle est la solidité de la stratégie sur les 12 années de test (notamment en 2020 et 2021) ?"
];

export const AiDiagnosticView: React.FC<AiDiagnosticViewProps> = ({ selectedVariant }) => {
  const [question, setQuestion] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [conversation, setConversation] = useState<{ q: string; a: string }[]>([
    {
      q: "Synthèse analytique immédiate : Pourquoi Strat 5 fonctionne et que préconiser ?",
      a: `### Diagnostic Stratégique Immédiat · Strat 5 (2015-2026)

1. **L'illusion mortelle du Taux de Réussite** :
   - L'investisseur novice cherche souvent un win rate élevé. Dans ce backtest, la variante brute sans gestion active (\`S10|R\`) affiche un win rate séduisant de **48.0%**. Pourtant, elle détruit **-1 059.2 pips** de capital avec un drawdown abyssal de 1 202 pips.
   - À l'opposé, la variante optimale \`E20|R2|S8|T2\` n'a qu'un win rate de **28.4%**, mais elle cumule **+1 540.4 pips** de profit net avec seulement 88.9 pips de drawdown historique.

2. **L'arme secrète : Le Stop Break-Even (\`SL_BE\`)** :
   - Sur 1 439 séances, exactement **748 positions** sont neutralisées à -1.00 pip.
   - En coupant court dès +2 pips de profit latent, la stratégie évite 748 pertes pleines à -9.00 pips, ce qui représente une **économie pure de 5 984 pips** !

3. **La règle d'or du Stop Loss : S8 > S10** :
   - Sur les 24 variantes testées, le stop à 8 pips gagne 100% du temps contre le stop à 10 pips (+21% de gain total, drawdown diminué de 26%). Un stop court oblige le marché à délivrer son impulsion immédiatement sans errer.

4. **Recommandation de mise en production** :
   - Variante : \`E20|R2|S8|T2\`
   - Filtre horaire : Privilégier 12h30 (+354p, +5.14p/trade) et 14h00 (+155p) ; couper les signaux entre 13h00 et 13h30.
   - Filtre d'alignement : Exiger un momentum aligné (\`alMom = 1\`) pour maximiser l'espérance mathématique.`
    }
  ]);
  const [error, setError] = useState<string | null>(null);

  const handleAsk = async (textToAsk?: string) => {
    const q = textToAsk || question;
    if (!q.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          selectedVariant: selectedVariant.name,
          contextData: {
            pnl: selectedVariant.totalPnl,
            winRate: selectedVariant.winRate,
            profitFactor: selectedVariant.profitFactor,
            maxDrawdown: selectedVariant.maxDrawdown,
            exits: selectedVariant.exits,
            bestHours: selectedVariant.hours,
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data = await response.json();
      setConversation((prev) => [...prev, { q, a: data.answer || "Aucune réponse reçue." }]);
      setQuestion('');
    } catch (err: any) {
      console.error('AI error:', err);
      setError("Impossible de contacter le service IA. Vérifiez que le serveur dev est actif ou consultez les onglets de synthèse.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span>Diagnostic IA & Explication Stratégique Approfondie</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Posez vos questions ou testez des scénarios quantitatifs sur les données du backtest Strat 5.
        </p>
      </div>

      {/* Preset Questions Chips */}
      <div className="space-y-2">
        <div className="text-[11px] font-mono uppercase text-slate-400">
          Questions Fréquentes d'Analyse :
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESET_QUESTIONS.map((pq, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(pq)}
              disabled={loading}
              className="text-left text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {pq}
            </button>
          ))}
        </div>
      </div>

      {/* Input box */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
        <input
          type="text"
          placeholder="Posez votre question quantitative (ex: 'Que se passe-t-il si j'utilise A2 au lieu de T2 ?')..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          disabled={loading}
          className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-hidden px-2"
        />
        <button
          onClick={() => handleAsk()}
          disabled={!question.trim() || loading}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Analyse...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Analyser</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Conversation Thread */}
      <div className="space-y-4">
        {conversation.map((item, idx) => (
          <div key={idx} className="space-y-3">
            {/* Question */}
            <div className="flex items-start gap-3 justify-end">
              <div className="max-w-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs p-3 rounded-xl rounded-tr-xs font-medium">
                {item.q}
              </div>
            </div>

            {/* Answer */}
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0 mt-1">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl rounded-tl-xs p-5 text-xs text-slate-200 leading-relaxed space-y-3">
                <div 
                  className="prose prose-invert prose-xs max-w-none space-y-2"
                  style={{ whiteSpace: 'pre-line' }}
                >
                  {item.a}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
