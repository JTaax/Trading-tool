export interface StrategyInsight {
  id: string;
  title: string;
  category: 'paradox' | 'management' | 'stop' | 'filters' | 'timing';
  summary: string;
  details: string[];
  metrics: { label: string; value: string; badge?: string }[];
}

export const STRATEGY_GLOSSARY = {
  strategyName: "Strat 5",
  datasetPeriod: "2015 - 2026 (~12 ans)",
  totalBacktestTrades: 34536,
  uniqueTradingDays: 1439,
  variantsCount: 24,

  variantNomenclature: [
    {
      code: "E20",
      label: "Entrée & Extension (Range Breakout)",
      description: "Déclencheur d'entrée systématique sur franchissement ou extension du range de référence à 20 pips."
    },
    {
      code: "R2",
      label: "Profil de Risque / Ratio",
      description: "Gestion du ratio risque/rendement théorique 1:2 ou calibration de risque à 2% par position."
    },
    {
      code: "S8 vs S10",
      label: "Dimension du Stop Loss Initial",
      description: "Comparaison rigoureuse entre un Stop initial de 8 pips (S8) et un Stop de 10 pips (S10). S8 surclasse systématiquement S10."
    },
    {
      code: "R (Raw)",
      label: "Brut / Sans gestion active",
      description: "Sortie binaire uniquement sur Take Profit fixe ou Stop Loss complet. Résultat : lourdement perdant (-689 à -1059 pips)."
    },
    {
      code: "BE0_x",
      label: "Break-Even strict",
      description: "Déplacement du Stop au prix d'entrée (0 pip) dès que le gain latent atteint +x pips (ex. +2 pips ou +4 pips)."
    },
    {
      code: "BE-y_x",
      label: "Break-Even avec tolérance",
      description: "Déplacement du Stop à -y pips sous le prix d'entrée dès que le gain latent atteint +x pips."
    },
    {
      code: "A2 / A3",
      label: "Prise partielle & Sécurisation active",
      description: "Allégement et sécurisation dès +2 pips (A2) ou +3 pips (A3). Permet d'éliminer la majorité des retours à perte."
    },
    {
      code: "T2 / T3",
      label: "Trailing Stop dynamique",
      description: "Suivi de tendance avec resserrement progressif (SL_75 / SL_MOITIE) déclenché à +2 pips (T2, meilleure variante globale) ou +3 pips (T3)."
    }
  ],

  exitTypes: [
    {
      code: "TP",
      frenchName: "Take Profit Cible",
      description: "Objectif de profit intégral touché (~8 à 10 pips).",
      isWin: true
    },
    {
      code: "SL_MOITIE",
      frenchName: "Sortie Moitié / Prise Partielle",
      description: "Sortie avec profit partiel sécurisé (+5 à +8 pips). Clé de voûte de la rentabilité des variantes T2 et A2.",
      isWin: true
    },
    {
      code: "SL_BE",
      frenchName: "Sortie Break-Even / Frais",
      description: "Position coupée à quasi-zéro (-1.00 ou -3.00 pips couvrant spread et commission) évitant une perte pleine de -9.00 pips.",
      isWin: false
    },
    {
      code: "TP_OPPOSE",
      frenchName: "Sortie sur Signal Inverse",
      description: "Clôture anticipée de position lorsqu'un signal contraire est détecté dans le carnet/indicateur (+1 à +6 pips).",
      isWin: true
    },
    {
      code: "SL_75",
      frenchName: "Trailing Stop 75%",
      description: "Resserrement dynamique à 75% du risque pour laisser courir les mouvements puissants.",
      isWin: false
    },
    {
      code: "SL",
      frenchName: "Stop Loss Plein",
      description: "Perte maximale encaissée (-9.00 pips pour S8, -11.00 pips pour S10 avec spread).",
      isWin: false
    },
    {
      code: "EOD / EOD_APRES_MOITIE",
      frenchName: "Fin de Journée (End of Day)",
      description: "Clôture obligatoire de la position en fin de session pour éviter le risque d'overnight.",
      isWin: false
    }
  ],

  insights: [
    {
      id: "winrate-paradox",
      category: "paradox",
      title: "Le Paradoxe du Taux de Réussite (Win Rate vs Espérance)",
      summary: "Une stratégie à 48% de win rate s'effondre à -1 059 pips, tandis qu'une stratégie à 28.4% génère +1 540 pips.",
      details: [
        "Dans la variante brute (S10|R), le taux de réussite est élevé (48.0%), mais chaque perte coûte -11 pips alors que chaque gain ne rapporte que ~8 pips. Résultat : une perte nette continue de -1 059.2 pips et un drawdown de 1 202 pips.",
        "Dans la variante T2 (E20|R2|S8|T2), le taux de réussite brut n'est que de 28.4%. Cependant, 748 trades perdants sont transformés en petites sorties BE (-1.00 pip) au lieu de pertes complètes (-9.00 pips).",
        "Cette asymétrie propulse le Profit Factor à 1.48 et réduit le Max Drawdown à seulement 88.9 pips sur 12 ans."
      ],
      metrics: [
        { label: "Win Rate Brut (R)", value: "48.0%", badge: "Perdant (-1059p)" },
        { label: "Win Rate T2", value: "28.4%", badge: "Gagnant (+1540p)" },
        { label: "Trades Neutralisés en BE", value: "748 / 1439", badge: "52% sauvés" }
      ]
    },
    {
      id: "stop-size-dominance",
      category: "stop",
      title: "Supériorité Absolue du Stop Loss 8 Pips (S8 vs S10)",
      summary: "Le Stop Loss à 8 pips surpasse le Stop Loss à 10 pips sur l'intégralité des 12 configurations de gestion.",
      details: [
        "Augmenter le Stop à 10 pips n'améliore le taux de victoire que de 0.3% (de 28.4% à 28.7%), mais alourdit considérablement le coût des échecs (-11.0 pips vs -9.0 pips avec spread).",
        "En T2 : S8 produit +1 540.4 pips avec un Drawdown de 88.9 pips (Ratio Calmar de 17.3).",
        "En T2 : S10 produit seulement +1 271.3 pips avec un Drawdown de 120.9 pips (Ratio Calmar de 10.5).",
        "Conclusion : Ne donnez pas d'espace supplémentaire au marché si le momentum initial échoue."
      ],
      metrics: [
        { label: "Surperformance S8 vs S10", value: "+269.1 pips", badge: "+21% de gain" },
        { label: "Réduction du Drawdown", value: "-26.5%", badge: "Risque minimisé" },
        { label: "Ratio Calmar S8", value: "17.3x", badge: "Excellence quant" }
      ]
    },
    {
      id: "breakeven-timing",
      category: "management",
      title: "Gestion Active : Le Seuil Critique de Sécurisation à +2 Pips",
      summary: "Protéger la position dès +2 pips (T2, A2, BE0_2) surperforme largement une attente à +4 pips (BE0_4).",
      details: [
        "BE0_2 (sécurisation à +2 pips) génère +1 458.3 pips (PF 1.46).",
        "BE0_4 (sécurisation différée à +4 pips) ne génère que +976.4 pips (PF 1.22) avec un Drawdown plus que doublé (213.5 pips vs 94.9 pips).",
        "L'ajout d'un trailing partiel dynamique (T2) apporte un surplus de +82.1 pips par rapport au BE pur, tout en réduisant encore le Drawdown à 88.9 pips."
      ],
      metrics: [
        { label: "Gain Sécurisation +2 pips (T2)", value: "+1540.4 p", badge: "Optimal" },
        { label: "Gain Sécurisation +4 pips", value: "+976.4 p", badge: "-36% rendement" },
        { label: "Protection Drawdown T2", value: "88.9 pips", badge: "Meilleure stabilité" }
      ]
    },
    {
      id: "timing-windows",
      category: "timing",
      title: "Horaires Clés : Créneaux d'Or vs Zones Toxiques",
      summary: "La rentabilité est très fortement concentrée sur 4 fenêtres horaires précises.",
      details: [
        "Créneau d'Or 12h30 (12.5) : 69 trades, +354.4 pips cumulés, 47.8% de win rate et un exceptionnel +5.14 pips d'espérance par trade.",
        "Créneau 14h00 (14.0) : 35 trades, +155.7 pips, 48.6% de win rate, +4.45 pips par trade.",
        "Créneau 07h15 (7.25) : 33 trades, +120.2 pips, 42.4% de win rate, +3.64 pips par trade.",
        "Créneaux à éviter impérativement : 13h00 (-44.3 pips), 15h30 (-39.9 pips), 09h00 (-34.7 pips) et 06h45 (-28.5 pips)."
      ],
      metrics: [
        { label: "Meilleur Créneau (12h30)", value: "+5.14 p/trade", badge: "Espérance x5" },
        { label: "Win Rate 14h00", value: "48.6%", badge: "Haute fiabilité" },
        { label: "Pire Créneau (13h00)", value: "-1.13 p/trade", badge: "À filtrer" }
      ]
    },
    {
      id: "indicators-filters",
      category: "filters",
      title: "Filtres Indicateurs : Rôle Clé de la Tendance et de l'Alignement",
      summary: "L'alignement Momentum (alMom = 1) booste l'espérance mathématique de +50%.",
      details: [
        "Filtre alMom (Alignment Momentum) = 1 : +575.5 pips sur 386 trades, soit +1.49 pips/trade avec 32.1% de win rate, contre +0.93 pips/trade quand alMom = -1.",
        "Filtre tEma (Trend EMA) = 1 : +861.2 pips sur 714 trades (+1.21 pips/trade). Les rares trades neutres (0) sont perdants (-1.30 p/trade).",
        "Régularité Long vs Short : Équilibre quasi parfait entre LONG (+788.6 pips, 741 trades) et SHORT (+751.7 pips, 698 trades), prouvant la robustesse directionnelle de la stratégie."
      ],
      metrics: [
        { label: "Espérance avec alMom = 1", value: "+1.49 p/trade", badge: "Boost +60%" },
        { label: "Performance LONG", value: "+788.6 pips", badge: "51.2% du total" },
        { label: "Performance SHORT", value: "+751.7 pips", badge: "48.8% du total" }
      ]
    }
  ]
};
