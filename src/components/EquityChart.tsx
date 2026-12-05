import React, { useState, useMemo, useRef } from 'react';
import { VariantStats } from '../types/strat5';
import { 
  TrendingUp, 
  TrendingDown, 
  Layers, 
  Eye, 
  RefreshCw,
  Info
} from 'lucide-react';

interface EquityChartProps {
  variants: VariantStats[];
  selectedVariantNames: string[];
  onToggleVariant: (name: string) => void;
  onSetVariants: (names: string[]) => void;
}

const COLOR_PALETTE = [
  '#10b981', // emerald-500 (best)
  '#06b6d4', // cyan-500
  '#3b82f6', // blue-500
  '#a855f7', // purple-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500 (worst)
  '#ec4899', // pink-500
  '#64748b', // slate-500
];

export const EquityChart: React.FC<EquityChartProps> = ({
  variants,
  selectedVariantNames,
  onToggleVariant,
  onSetVariants,
}) => {
  const [chartMode, setChartMode] = useState<'equity' | 'drawdown'>('equity');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Active variants data
  const activeVariants = useMemo(() => {
    return variants.filter((v) => selectedVariantNames.includes(v.name));
  }, [variants, selectedVariantNames]);

  // Determine min and max values for the chart
  const { minVal, maxVal, totalPoints, sampleDates } = useMemo(() => {
    let min = 0;
    let max = 0;
    let pointsCount = 0;
    const dates: { index: number; label: string }[] = [];

    activeVariants.forEach((v) => {
      pointsCount = Math.max(pointsCount, v.equityCurve.length);
      v.equityCurve.forEach((pt) => {
        const val = chartMode === 'equity' ? pt.cumPnl : -pt.drawdown;
        if (val < min) min = val;
        if (val > max) max = val;
      });
    });

    // Provide reasonable bounds
    if (min === max) {
      min = -100;
      max = 100;
    }
    const pad = (max - min) * 0.08;
    min -= pad;
    max += pad;

    // Sample ~6 date labels from first active variant
    if (activeVariants[0] && activeVariants[0].equityCurve.length > 0) {
      const curve = activeVariants[0].equityCurve;
      const step = Math.floor(curve.length / 6);
      for (let i = 0; i < curve.length; i += step) {
        dates.push({ index: i, label: curve[i].day.slice(0, 7) });
      }
      if (dates[dates.length - 1].index !== curve.length - 1) {
        dates.push({ index: curve.length - 1, label: curve[curve.length - 1].day.slice(0, 7) });
      }
    }

    return { minVal: min, maxVal: max, totalPoints: pointsCount || 1, sampleDates: dates };
  }, [activeVariants, chartMode]);

  // Presets
  const applyPreset = (preset: 'top3' | 'paradox' | 's8_vs_s10' | 'all_s8') => {
    if (preset === 'top3') {
      onSetVariants(['E20|R2|S8|T2', 'E20|R2|S8|A2', 'E20|R2|S8|T3']);
    } else if (preset === 'paradox') {
      onSetVariants(['E20|R2|S8|T2', 'E20|R2|S8|R', 'E20|R2|S10|R']);
    } else if (preset === 's8_vs_s10') {
      onSetVariants(['E20|R2|S8|T2', 'E20|R2|S10|T2', 'E20|R2|S8|R', 'E20|R2|S10|R']);
    } else if (preset === 'all_s8') {
      onSetVariants(variants.filter((v) => v.stopSize === 'S8').slice(0, 6).map((v) => v.name));
    }
  };

  // SVG Coordinates calculation
  const width = 1000;
  const height = 400;
  const padding = { top: 20, right: 30, bottom: 40, left: 70 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  const getY = (val: number) => {
    const ratio = (val - minVal) / (maxVal - minVal);
    return padding.top + (1 - ratio) * plotHeight;
  };

  const getX = (idx: number, count: number) => {
    if (count <= 1) return padding.left;
    return padding.left + (idx / (count - 1)) * plotWidth;
  };

  const zeroY = getY(0);

  // Mouse hover handler
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const svgX = (mouseX / rect.width) * width;
    
    if (svgX < padding.left || svgX > width - padding.right || !activeVariants[0]) {
      setHoverIndex(null);
      return;
    }

    const curveLen = activeVariants[0].equityCurve.length;
    const ratio = (svgX - padding.left) / plotWidth;
    const closestIdx = Math.max(0, Math.min(curveLen - 1, Math.round(ratio * (curveLen - 1))));
    setHoverIndex(closestIdx);
  };

  return (
    <div className="space-y-6">
      {/* Chart Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Comparateur Graphique d'Équité & Drawdown</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Historique complet sur 12 ans (34 536 points échantillonnés).
          </p>
        </div>

        {/* View Mode & Preset Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode toggle */}
          <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg text-xs">
            <button
              onClick={() => setChartMode('equity')}
              className={`px-3 py-1 font-medium rounded transition-colors cursor-pointer ${
                chartMode === 'equity'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Équité (PnL pips)
            </button>
            <button
              onClick={() => setChartMode('drawdown')}
              className={`px-3 py-1 font-medium rounded transition-colors cursor-pointer ${
                chartMode === 'drawdown'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Drawdown Sous-Marin
            </button>
          </div>

          {/* Preset Buttons */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <button
              onClick={() => applyPreset('top3')}
              className="px-2.5 py-1 text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded transition-colors cursor-pointer"
            >
              Top 3 Gagnants
            </button>
            <button
              onClick={() => applyPreset('paradox')}
              className="px-2.5 py-1 text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded transition-colors cursor-pointer text-amber-300 font-semibold"
            >
              Paradoxe Win Rate
            </button>
            <button
              onClick={() => applyPreset('s8_vs_s10')}
              className="px-2.5 py-1 text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded transition-colors cursor-pointer"
            >
              S8 vs S10
            </button>
          </div>
        </div>
      </div>

      {/* Variant Selector Tags */}
      <div className="flex flex-wrap items-center gap-1.5 p-3 bg-slate-900/60 border border-slate-800 rounded-lg">
        <span className="text-xs text-slate-400 font-mono mr-1">VARIANTES ACTIVES :</span>
        {variants.slice(0, 10).map((v, i) => {
          const isSelected = selectedVariantNames.includes(v.name);
          const color = isSelected 
            ? COLOR_PALETTE[selectedVariantNames.indexOf(v.name) % COLOR_PALETTE.length] 
            : undefined;

          return (
            <button
              key={v.name}
              onClick={() => onToggleVariant(v.name)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-slate-800 text-white border'
                  : 'bg-slate-950/60 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
              style={{ borderColor: isSelected ? color : undefined }}
            >
              {isSelected && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
              )}
              <span>{v.name}</span>
            </button>
          );
        })}
      </div>

      {/* SVG Chart Container */}
      <div 
        ref={containerRef}
        className="bg-slate-900 border border-slate-800 rounded-xl p-4 lg:p-6 relative select-none"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            {activeVariants.map((v, idx) => {
              const color = COLOR_PALETTE[idx % COLOR_PALETTE.length];
              return (
                <linearGradient
                  key={v.name}
                  id={`grad-${idx}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={color} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={color} stopOpacity="0.0" />
                </linearGradient>
              );
            })}
          </defs>

          {/* Grid lines (horizontal) */}
          {[-1000, -500, 0, 500, 1000, 1500].map((level) => {
            if (level < minVal || level > maxVal) return null;
            const y = getY(level);
            const isZero = level === 0;
            return (
              <g key={level}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke={isZero ? '#475569' : '#1e293b'}
                  strokeWidth={isZero ? 1.5 : 1}
                  strokeDasharray={isZero ? undefined : '4 4'}
                />
                <text
                  x={padding.left - 10}
                  y={y + 3}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-mono"
                >
                  {level > 0 ? `+${level}` : level} p
                </text>
              </g>
            );
          })}

          {/* Zero baseline highlight */}
          {zeroY >= padding.top && zeroY <= height - padding.bottom && (
            <line
              x1={padding.left}
              y1={zeroY}
              x2={width - padding.right}
              y2={zeroY}
              stroke="#64748b"
              strokeWidth="1.2"
            />
          )}

          {/* Date Axis X labels */}
          {sampleDates.map((item, idx) => {
            const x = getX(item.index, activeVariants[0]?.equityCurve.length || 1);
            return (
              <g key={idx}>
                <line
                  x1={x}
                  y1={height - padding.bottom}
                  x2={x}
                  y2={height - padding.bottom + 5}
                  stroke="#475569"
                />
                <text
                  x={x}
                  y={height - padding.bottom + 18}
                  textAnchor="middle"
                  className="text-[10px] fill-slate-400 font-mono"
                >
                  {item.label}
                </text>
              </g>
            );
          })}

          {/* Render Curve Paths */}
          {activeVariants.map((v, idx) => {
            const color = COLOR_PALETTE[idx % COLOR_PALETTE.length];
            const curve = v.equityCurve;
            if (!curve || curve.length === 0) return null;

            const pathCommands = curve.map((pt, i) => {
              const val = chartMode === 'equity' ? pt.cumPnl : -pt.drawdown;
              const x = getX(i, curve.length);
              const y = getY(val);
              return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
            }).join(' ');

            const areaCommands = `
              ${pathCommands}
              L ${getX(curve.length - 1, curve.length)} ${zeroY}
              L ${getX(0, curve.length)} ${zeroY}
              Z
            `;

            return (
              <g key={v.name}>
                {/* Area fill for primary/first curve */}
                {idx === 0 && (
                  <path
                    d={areaCommands}
                    fill={`url(#grad-${idx})`}
                  />
                )}
                {/* Stroke path */}
                <path
                  d={pathCommands}
                  fill="none"
                  stroke={color}
                  strokeWidth={idx === 0 ? 2.5 : 1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* Interactive Hover Crosshair */}
          {hoverIndex !== null && activeVariants[0] && (
            <g>
              <line
                x1={getX(hoverIndex, activeVariants[0].equityCurve.length)}
                y1={padding.top}
                x2={getX(hoverIndex, activeVariants[0].equityCurve.length)}
                y2={height - padding.bottom}
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {activeVariants.map((v, idx) => {
                const color = COLOR_PALETTE[idx % COLOR_PALETTE.length];
                const pt = v.equityCurve[hoverIndex];
                if (!pt) return null;
                const val = chartMode === 'equity' ? pt.cumPnl : -pt.drawdown;
                const x = getX(hoverIndex, v.equityCurve.length);
                const y = getY(val);

                return (
                  <circle
                    key={v.name}
                    cx={x}
                    cy={y}
                    r="4"
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                );
              })}
            </g>
          )}
        </svg>

        {/* Hover Tooltip Box */}
        {hoverIndex !== null && activeVariants[0] && (
          <div className="absolute top-4 right-4 bg-slate-950/90 border border-slate-700/80 rounded-lg p-3 shadow-xl backdrop-blur-xs text-xs pointer-events-none min-w-56 font-mono">
            <div className="text-slate-400 border-b border-slate-800 pb-1.5 mb-2 flex items-center justify-between">
              <span>Date : {activeVariants[0].equityCurve[hoverIndex]?.day}</span>
              <span className="text-[10px]">Trade #{activeVariants[0].equityCurve[hoverIndex]?.tradeIndex}</span>
            </div>
            <div className="space-y-1.5">
              {activeVariants.map((v, idx) => {
                const color = COLOR_PALETTE[idx % COLOR_PALETTE.length];
                const pt = v.equityCurve[hoverIndex];
                if (!pt) return null;
                const val = chartMode === 'equity' ? pt.cumPnl : pt.drawdown;

                return (
                  <div key={v.name} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      <span className="text-slate-300 truncate max-w-28">{v.name}</span>
                    </div>
                    <span className={`font-bold ${val > 0 ? 'text-emerald-400' : val < 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                      {chartMode === 'equity' ? (val > 0 ? `+${val} p` : `${val} p`) : `-${val} p`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Comparison Strip Beneath Chart */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {activeVariants.map((v, idx) => {
          const color = COLOR_PALETTE[idx % COLOR_PALETTE.length];
          return (
            <div 
              key={v.name}
              className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="font-mono font-bold text-white">{v.name}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  {v.stopSize} · {v.management}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 font-mono">
                <div>
                  <div className="text-[10px] text-slate-400">Profit Net</div>
                  <div className={`font-bold ${v.totalPnl > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {v.totalPnl > 0 ? `+${v.totalPnl}` : v.totalPnl} p
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Profit Factor</div>
                  <div className="font-bold text-slate-200">{v.profitFactor}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Max DD</div>
                  <div className="font-bold text-rose-400">{v.maxDrawdown} p</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
