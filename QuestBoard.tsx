
import React from 'react';
import { Quest } from '../types';
import { ICONS, STAT_CONFIG } from '../constants';

interface QuestBoardProps {
  quests: Quest[];
  onToggleQuest: (id: string, action: 'complete' | 'fail' | 'reset') => void;
  isGenerating: boolean;
}

const QuestBoard: React.FC<QuestBoardProps> = ({ quests, onToggleQuest, isGenerating }) => {
  if (isGenerating) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-[300px] sm:h-[400px] bg-slate-800/20 border border-slate-700/30 rounded-2xl sm:rounded-[2rem] animate-pulse flex items-center justify-center">
            <div className="text-slate-600 font-black text-[8px] sm:text-[10px] uppercase tracking-[0.3em]">Calibrating...</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {quests.map(quest => {
        const isActionable = !quest.completed && !quest.failed;
        
        return (
          <div 
            key={quest.id}
            className={`relative overflow-hidden group p-5 sm:p-6 rounded-2xl sm:rounded-[2rem] border transition-all duration-500 flex flex-col ${
              quest.completed 
              ? 'bg-emerald-500/5 border-emerald-500/20 shadow-none' 
              : quest.failed
              ? 'bg-rose-500/5 border-rose-500/20 shadow-none grayscale-[0.5]'
              : 'bg-slate-800/30 border-slate-700/40 hover:bg-slate-800/60 hover:border-indigo-500/50 shadow-xl hover:shadow-indigo-500/5'
            }`}
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-4 sm:mb-5">
              <div className={`px-2 sm:px-3 py-1 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-widest ${
                quest.type === 'weekly' ? 'bg-purple-500/20 text-purple-400' : 'bg-indigo-500/20 text-indigo-400'
              }`}>
                {quest.type}
              </div>
              <div className={`p-1.5 sm:p-2 rounded-xl ${
                quest.completed ? 'text-emerald-400' : quest.failed ? 'text-rose-400' : 'text-slate-600 group-hover:text-indigo-400'
              }`}>
                {quest.completed ? <ICONS.CheckCircle /> : quest.failed ? <ICONS.AlertCircle /> : <ICONS.Zap />}
              </div>
            </div>
            
            <h3 className={`font-bold font-heading text-lg sm:text-xl mb-2 transition-colors duration-300 ${
              quest.completed ? 'text-emerald-300' : quest.failed ? 'text-rose-300 line-through' : 'text-white'
            }`}>
              {quest.title}
            </h3>
            
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4 sm:mb-6 flex-grow">
              {quest.description}
            </p>

            {/* Potential Impacts */}
            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              <div className="flex items-center justify-between">
                <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Vector Shift</span>
                <div className="h-px flex-grow mx-2 sm:mx-3 bg-slate-800"></div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(quest.impact).map(([stat, val]) => {
                  const safeStat = (stat in STAT_CONFIG) ? stat : 'growth';
                  const config = STAT_CONFIG[safeStat as keyof typeof STAT_CONFIG];
                  const numericVal = val as number;
                  return (
                    <div key={stat} className="flex flex-col p-1.5 sm:p-2 rounded-xl bg-slate-900/40 border border-slate-800/40">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[7px] sm:text-[8px] font-bold text-slate-500 uppercase truncate mr-1">{config.label}</span>
                        <span className="text-[8px] sm:text-[10px] font-black text-emerald-400">+{numericVal}</span>
                      </div>
                      <div className="h-0.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${(numericVal/15)*100}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 sm:gap-3">
              {isActionable ? (
                <>
                  <button
                    onClick={() => onToggleQuest(quest.id, 'complete')}
                    className="w-full py-2.5 sm:py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
                  >
                    Initiate
                  </button>
                  <button
                    onClick={() => onToggleQuest(quest.id, 'fail')}
                    className="w-full py-2 sm:py-2.5 bg-slate-900/40 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 border border-slate-800 hover:border-rose-500/30 rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    Fail
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onToggleQuest(quest.id, 'reset')}
                  className="w-full py-2.5 sm:py-3 bg-slate-800/50 hover:bg-slate-700 text-slate-400 rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Clear Entry
                </button>
              )}
            </div>

            {/* Deadline */}
            <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between text-[8px] sm:text-[9px] font-bold text-slate-600">
              <span className="uppercase tracking-tighter sm:tracking-normal">Deadline Affinity</span>
              <span className={quest.failed ? 'text-rose-500' : ''}>
                {new Date(quest.deadline).toLocaleDateString()}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default QuestBoard;
