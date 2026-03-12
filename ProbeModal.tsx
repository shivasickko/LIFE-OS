
import React from 'react';
import { ProbeQuestion, PredictionResults } from '../types';
import { ICONS, STAT_CONFIG } from '../constants';

interface ProbeModalProps {
  probe: ProbeQuestion | null;
  onAnswer: (isYes: boolean) => void;
  onClose: () => void;
}

const ImpactList: React.FC<{ impact: Partial<PredictionResults> }> = ({ impact }) => {
  return (
    <div className="grid grid-cols-2 gap-2.5 mt-3">
      {Object.entries(impact).map(([stat, val]) => {
        const config = STAT_CONFIG[stat as keyof typeof STAT_CONFIG];
        const numericVal = val as number;
        const isPositive = (numericVal || 0) > 0;
        // Normalize magnitude for visual bar: 15 points = 100%
        const magnitude = Math.min(100, (Math.abs(numericVal) / 15) * 100);

        return (
          <div key={stat} className="relative group/impact overflow-hidden flex flex-col p-2 bg-slate-950/40 rounded-xl border border-white/5 transition-all hover:border-white/10">
            {/* Magnitude Energy Fill */}
            <div 
              className={`absolute bottom-0 left-0 h-0.5 opacity-60 transition-all duration-1000 ${isPositive ? 'bg-emerald-400' : 'bg-rose-400'}`}
              style={{ width: `${magnitude}%` }}
            />
            
            <div className="flex items-center justify-between gap-1 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className={isPositive ? 'text-emerald-400' : 'text-rose-400'}>
                  {isPositive ? <ICONS.TrendingUp className="w-2.5 h-2.5" /> : <ICONS.TrendingDown className="w-2.5 h-2.5" />}
                </div>
                <span className="text-[9px] font-black uppercase text-slate-400 truncate tracking-tighter">{config.label}</span>
              </div>
              <span className={`text-[10px] font-black ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isPositive ? '+' : ''}{numericVal}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ProbeModal: React.FC<ProbeModalProps> = ({ probe, onAnswer, onClose }) => {
  if (!probe) return null;

  const isImpactPositive = (impact: Partial<PredictionResults>) => {
    return Object.values(impact).reduce((acc, val) => acc + (val as number), 0) > 0;
  };

  const yesIsPositive = isImpactPositive(probe.yesImpact);
  const noIsPositive = isImpactPositive(probe.noImpact);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-xl">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700/50 rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500 ring-1 ring-white/5">
        <div className="p-10 text-center space-y-10">
          <div className="relative inline-flex items-center justify-center p-5 rounded-full bg-indigo-500/10 text-indigo-400 ring-8 ring-indigo-500/5">
            <ICONS.AlertCircle />
            <div className="absolute inset-0 animate-ping rounded-full bg-indigo-500/10 pointer-events-none"></div>
          </div>
          
          <div>
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500 mb-4 opacity-70">Behavioral Calibration Required</h2>
            <p className="text-2xl md:text-3xl font-bold font-heading text-white leading-tight px-4">
              {probe.text}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Yes Option */}
            <div className="flex flex-col gap-4 group">
              <button
                onClick={() => onAnswer(true)}
                className={`py-6 font-black uppercase tracking-widest text-sm rounded-[1.5rem] transition-all active:scale-95 shadow-xl ${
                  yesIsPositive 
                  ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 shadow-emerald-500/20' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                }`}
              >
                {probe.yesLabel}
              </button>
              <div className="p-4 bg-slate-800/20 rounded-[1.5rem] border border-slate-800 text-left backdrop-blur-sm">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Predicted Deltas</div>
                <ImpactList impact={probe.yesImpact} />
              </div>
            </div>

            {/* No Option */}
            <div className="flex flex-col gap-4 group">
              <button
                onClick={() => onAnswer(false)}
                className={`py-6 font-black uppercase tracking-widest text-sm rounded-[1.5rem] transition-all active:scale-95 shadow-xl ${
                  noIsPositive 
                  ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 shadow-emerald-500/20' 
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                }`}
              >
                {probe.noLabel}
              </button>
              <div className="p-4 bg-slate-800/20 rounded-[1.5rem] border border-slate-800 text-left backdrop-blur-sm">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Predicted Deltas</div>
                <ImpactList impact={probe.noImpact} />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
            Neural weights will be adjusted permanently based on this vector. These choices modulate your global centrality and resilience baseline.
          </p>
        </div>
        
        <button 
          onClick={onClose}
          className="w-full py-6 border-t border-slate-800/50 text-slate-500 hover:text-white font-bold text-xs uppercase tracking-[0.3em] transition-all bg-slate-900/40 hover:bg-slate-800/40"
        >
          Decline Calibration Sequence
        </button>
      </div>
    </div>
  );
};

export default ProbeModal;
