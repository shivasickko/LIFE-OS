
import React, { useState, useEffect } from 'react';
import { DiagnosticQuestion, DiagnosticAnalysis, PredictionResults, DiagnosticOption } from '../types';
import { generateDeepDiagnostic, analyzeDeepDiagnostic } from '../services/api';
import { ICONS, STAT_CONFIG } from '../constants';

interface DiagnosticFlowProps {
  userFocus: string[];
  isFirstTime: boolean;
  onComplete: (analysis: DiagnosticAnalysis) => void;
  onCancel: () => void;
}

const DiagnosticFlow: React.FC<DiagnosticFlowProps> = ({ userFocus, isFirstTime, onComplete, onCancel }) => {
  const [step, setStep] = useState<'intro' | 'loading' | 'questions' | 'analyzing'>('intro');
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<'normal' | 'deep'>('normal');

  const startDiagnostic = async (selectedMode: 'normal' | 'deep') => {
    setMode(selectedMode);
    setStep('loading');
    try {
      const qs = await generateDeepDiagnostic(userFocus, selectedMode);
      if (!qs || qs.length === 0) throw new Error("No questions generated");
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(0));
      setStep('questions');
    } catch (e) {
      console.error(e);
      onCancel();
    }
  };

  const handleSelect = (option: DiagnosticOption, idx: number) => {
    setSelectedOptionIdx(idx);
    const updated = [...answers];
    updated[currentIdx] = option.value;
    setAnswers(updated);
    
    setTimeout(() => {
      setSelectedOptionIdx(null);
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(currentIdx + 1);
      } else {
        performAnalysis(updated);
      }
    }, 400);
  };

  const performAnalysis = async (finalAnswers: number[]) => {
    setStep('analyzing');
    try {
      const result = await analyzeDeepDiagnostic(
        questions.map((q, i) => ({ 
          statement: q.statement, 
          value: finalAnswers[i],
          targetStat: q.targetStat 
        }))
      );
      onComplete(result);
    } catch (e) {
      console.error(e);
      onCancel();
    }
  };

  if (step === 'intro') {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-slate-950/95 backdrop-blur-2xl">
        <div className="max-w-4xl w-full text-center space-y-8 sm:space-y-10 animate-in fade-in zoom-in duration-700 px-4">
          <div className="relative">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-indigo-500/10 rounded-[1.5rem] sm:rounded-[2rem] flex items-center justify-center mx-auto ring-8 ring-indigo-500/5">
              <ICONS.Chart />
            </div>
            {isFirstTime && (
              <div className="absolute -top-2 -right-2 sm:-top-4 sm:-right-4 px-3 py-1 bg-emerald-500 text-slate-950 text-[9px] sm:text-[10px] font-black rounded-lg shadow-lg rotate-12">
                START HERE
              </div>
            )}
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-white">
              Choose Analysis Path
            </h2>
            <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-lg mx-auto">
              Select how you want to be assessed today. Deep analysis offers high-precision behavioral mapping.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <button 
              onClick={() => startDiagnostic('normal')}
              className="flex flex-col items-start p-6 bg-slate-900 border border-slate-800 rounded-[2rem] hover:border-indigo-500/50 hover:bg-slate-800/40 transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center mb-4 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                 <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 18h11"/></svg>
              </div>
              <h3 className="text-white font-bold text-lg mb-2">Everyday Scan</h3>
              <p className="text-slate-500 text-xs leading-relaxed mb-6">Simple questions about daily chores and habits. Quick baseline check.</p>
              <div className="mt-auto px-4 py-2 bg-indigo-600/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-lg">10 Questions</div>
            </button>

            <button 
              onClick={() => startDiagnostic('deep')}
              className="flex flex-col items-start p-6 bg-slate-900 border border-indigo-500/20 rounded-[2rem] hover:border-indigo-400 hover:bg-slate-800/40 transition-all text-left group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl -mr-16 -mt-16"></div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                 <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>
              </div>
              <h3 className="text-white font-bold text-lg mb-2">Deep Learning Test</h3>
              <p className="text-slate-500 text-xs leading-relaxed mb-6">Introspective & philosophical. Highly accurate mapping of your core growth potential.</p>
              <div className="mt-auto px-4 py-2 bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-indigo-500/20">15 Questions</div>
            </button>
          </div>

          {!isFirstTime && (
            <button 
              onClick={onCancel}
              className="text-slate-600 hover:text-white font-bold text-[10px] uppercase tracking-widest transition-colors"
            >
              Skip for now
            </button>
          )}
        </div>
      </div>
    );
  }

  if (step === 'loading' || step === 'analyzing' || questions.length === 0) {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center p-6 bg-slate-950/95 backdrop-blur-2xl">
        <div className="space-y-8 text-center">
          <div className="relative w-16 h-16 sm:w-24 sm:h-24 mx-auto">
            <div className={`absolute inset-0 border-4 ${mode === 'deep' ? 'border-indigo-500/20' : 'border-slate-800'} rounded-full`}></div>
            <div className={`absolute inset-0 border-4 ${mode === 'deep' ? 'border-indigo-400' : 'border-emerald-500'} border-t-transparent rounded-full animate-spin`}></div>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-white mb-2">
              {step === 'loading' ? 'Synthesizing Scenarios...' : 'Deconstructing Behavioral Vectors...'}
            </h2>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">
              {mode === 'deep' ? 'Accessing Philosophical Core...' : 'Syncing Daily Metrics...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;
  
  // Safe access to STAT_CONFIG with fallback
  const targetKey = (currentQ.targetStat in STAT_CONFIG) ? currentQ.targetStat : 'growth';
  const targetConfig = STAT_CONFIG[targetKey as keyof typeof STAT_CONFIG];

  return (
    <div className={`fixed inset-0 z-[60] flex flex-col p-4 sm:p-6 backdrop-blur-3xl overflow-y-auto ${mode === 'deep' ? 'bg-indigo-950/20' : 'bg-slate-950/98'}`}>
      <div className="max-w-4xl w-full mx-auto flex-grow flex flex-col justify-center py-8 sm:py-12">
        {/* Header/Progress */}
        <div className="mb-8 sm:mb-16">
          <div className="flex justify-between items-center mb-6">
            <button 
              onClick={() => currentIdx > 0 && setCurrentIdx(currentIdx - 1)}
              className={`text-slate-500 hover:text-white transition-all ${currentIdx === 0 ? 'invisible' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <div className="flex flex-col items-center gap-1 sm:gap-2">
               <span className="text-[8px] sm:text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em]">{mode === 'deep' ? 'Deep Query' : 'Query'} {currentIdx + 1} of {questions.length}</span>
               <div className="flex items-center gap-2">
                 <div className={`w-2 h-2 rounded-full ${targetConfig.color.replace('text-', 'bg-')}`}></div>
                 <span className={`text-[8px] sm:text-[9px] font-black uppercase tracking-widest ${targetConfig.color}`}>{targetConfig.label}</span>
               </div>
            </div>
            <div className="w-5 h-5 sm:w-6 sm:h-6 invisible"></div>
          </div>
          <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${mode === 'deep' ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500' : 'bg-gradient-to-r from-emerald-500 to-indigo-500'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Statement */}
        <div className="space-y-10 sm:space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <h3 className={`text-xl sm:text-2xl md:text-3xl font-bold font-heading text-white leading-tight px-4 ${mode === 'deep' ? 'italic' : ''}`}>
              {currentQ.statement}
            </h3>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-4 max-w-2xl mx-auto">
            {currentQ.options.map((opt, i) => {
              const isSelected = selectedOptionIdx === i;
              return (
                <button
                  key={i}
                  onClick={() => handleSelect(opt, i)}
                  className={`group relative flex flex-col p-6 sm:p-8 rounded-3xl border-2 transition-all duration-300 text-left ${
                    isSelected 
                    ? 'bg-indigo-600 border-indigo-400 scale-[1.02] shadow-[0_20px_40px_rgba(79,70,229,0.3)]' 
                    : 'bg-slate-900/50 border-slate-800 hover:border-slate-600 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <span className={`text-base sm:text-lg font-bold leading-snug transition-colors ${isSelected ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                      {opt.label}
                    </span>
                    {isSelected && <div className="p-1 bg-white rounded-full text-indigo-600"><ICONS.CheckCircle /></div>}
                  </div>
                  <p className={`mt-3 text-xs sm:text-sm font-medium leading-relaxed transition-colors ${isSelected ? 'text-indigo-100' : 'text-slate-500 group-hover:text-slate-400'}`}>
                    {opt.context}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {!isFirstTime && (
          <div className="mt-12 flex justify-center">
            <button 
              onClick={onCancel}
              className="text-slate-600 hover:text-rose-400 font-bold text-[9px] sm:text-[10px] uppercase tracking-widest transition-colors"
            >
              Abort sequence
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiagnosticFlow;
