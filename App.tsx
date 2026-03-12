
import React, { useState, useEffect } from 'react';
import { PredictionResults, UserStats, NetworkStats, Recommendation, Quest, ProbeQuestion, DiagnosticAnalysis } from './types';
import { SYSTEM_PROBES, STAT_CONFIG, ICONS } from './constants';
import { calculateNewStats, fetchNetworkStats, fetchRecommendations, generateTailoredQuests } from './services/api';
import RadialStat from './components/RadialStat';
import NetworkView from './components/NetworkView';
import QuestBoard from './components/QuestBoard';
import ProbeModal from './components/ProbeModal';
import DiagnosticFlow from './components/DiagnosticFlow';

const App: React.FC = () => {
  // --- STATE ---
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingQuests, setIsGeneratingQuests] = useState(false);
  const [isDiagnosticActive, setIsDiagnosticActive] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [activeProbe, setActiveProbe] = useState<ProbeQuestion | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [stats, setStats] = useState<PredictionResults>({
    growth: 20,
    productivity: 20,
    focus: 20,
    resilience: 20,
    social_health: 20
  });
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [connections, setConnections] = useState<Recommendation[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    xp: 0,
    level: 1,
    influence: 'Low',
    currentFocus: ['Core Baseline'],
    isFirstTime: true,
    diagnosticFrequency: 'monthly'
  });

  // --- ACTIONS ---
  const updateStats = async (impacts: Partial<PredictionResults>[]) => {
    setIsLoading(true);
    try {
      const response = await calculateNewStats(stats, impacts);
      setStats(response.predictions);
      setUserStats(prev => ({ 
        ...prev, 
        xp: prev.xp + 120,
        level: Math.floor((prev.xp + 120) / 1000) + 1
      }));
    } catch (error) {
      console.error("Calibration failed", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleQuest = (id: string, action: 'complete' | 'fail' | 'reset') => {
    const updatedQuests = quests.map(q => {
      if (q.id === id) {
        if (action === 'complete' && !q.completed && !q.failed) {
          updateStats([q.impact]);
          return { ...q, completed: true, failed: false };
        }
        if (action === 'fail' && !q.completed && !q.failed) {
          updateStats([q.failureImpact]);
          return { ...q, failed: true, completed: false };
        }
        if (action === 'reset') {
           return { ...q, completed: false, failed: false };
        }
      }
      return q;
    });
    setQuests(updatedQuests);
  };

  const syncQuests = async () => {
    setIsGeneratingQuests(true);
    try {
      const newQuests = await generateTailoredQuests(userStats.currentFocus);
      setQuests(newQuests);
    } catch (error) {
      console.error("AI Sync failed", error);
    } finally {
      setIsGeneratingQuests(false);
    }
  };

  const handleDiagnosticComplete = (analysis: DiagnosticAnalysis) => {
    setStats(analysis.stats);
    setUserStats(prev => ({
      ...prev,
      level: Math.max(prev.level, analysis.suggestedLevel),
      xp: prev.xp + analysis.xpReward,
      isFirstTime: false,
      lastDiagnosticAt: new Date().toISOString()
    }));
    setIsDiagnosticActive(false);
    syncQuests();
  };

  const handleAddConnection = (peer: Recommendation) => {
    setConnections(prev => [...prev, peer]);
    setRecommendations(prev => prev.filter(r => r.id !== peer.id));
    updateStats([{ social_health: 5 }]);
  };

  const checkDiagnosticDue = () => {
    if (userStats.isFirstTime) return true;
    if (userStats.diagnosticFrequency === 'off') return false;
    if (!userStats.lastDiagnosticAt) return true;

    const last = new Date(userStats.lastDiagnosticAt).getTime();
    const now = new Date().getTime();
    const diff = now - last;
    const week = 7 * 24 * 60 * 60 * 1000;
    const month = 30 * 24 * 60 * 60 * 1000;

    if (userStats.diagnosticFrequency === 'weekly') return diff > week;
    if (userStats.diagnosticFrequency === 'monthly') return diff > month;
    return false;
  };

  useEffect(() => {
    const init = async () => {
      const netStats = await fetchNetworkStats();
      const recs = await fetchRecommendations();
      setConnections(recs.slice(0, 1));
      setRecommendations(recs.slice(1));
      setNetworkStats(netStats);
      
      if (checkDiagnosticDue()) {
        setIsDiagnosticActive(true);
      } else {
        syncQuests();
      }
    };
    init();
  }, []);

  return (
    <div className="min-h-screen pb-20 md:pb-8 selection:bg-indigo-500 selection:text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="font-black text-lg sm:text-xl italic text-white">L</span>
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-base sm:text-xl tracking-tight text-white leading-none">Life RPG</h1>
              <p className="text-[8px] sm:text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-1">Growth Engine v3.1</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Level {userStats.level} Voyager</div>
              <div className="w-24 lg:w-32 h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000" 
                  style={{ width: `${(userStats.xp % 1000) / 10}%` }}
                ></div>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <button 
                onClick={() => setIsDiagnosticActive(true)}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg sm:rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
              >
                <span className="hidden xs:inline">Calibration</span>
                <ICONS.Chart />
              </button>
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 sm:p-3 rounded-lg sm:rounded-2xl border transition-all active:scale-95 ${showSettings ? 'bg-indigo-500 text-white border-indigo-500' : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-800'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 sm:w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Settings Panel */}
      {showSettings && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-4 sm:mt-6 animate-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-800/40 border border-slate-700 p-6 sm:p-8 rounded-2xl sm:rounded-[2rem] backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1 sm:mb-2">Deep Calibration Frequency</h3>
                <p className="text-[10px] sm:text-sm text-slate-500 font-medium leading-tight">Schedule AI-powered behavioral mapping to keep your stats precise.</p>
              </div>
              <div className="flex bg-slate-900/80 p-1 rounded-xl sm:rounded-2xl border border-slate-700">
                {(['off', 'weekly', 'monthly'] as const).map((freq) => (
                  <button
                    key={freq}
                    onClick={() => setUserStats(prev => ({ ...prev, diagnosticFrequency: freq }))}
                    className={`px-3 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[8px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${userStats.diagnosticFrequency === freq ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 space-y-12 sm:space-y-16">
        {/* Core Stats */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white mb-1">State Visualization</h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">AI-Derived Metrics from Behavioral Vectors</p>
            </div>
            <div className={`inline-flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border transition-all ${isLoading ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400 animate-pulse' : 'bg-slate-800/40 border-slate-700/50 text-slate-400'}`}>
              <div className={`w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full ${isLoading ? 'bg-indigo-500' : 'bg-emerald-500'}`}></div>
              <span className="text-[9px] sm:text-xs font-black uppercase tracking-widest">{isLoading ? 'Processing' : 'Stable'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6">
            {Object.entries(stats).map(([key, val]) => (
              <RadialStat
                key={key}
                label={STAT_CONFIG[key as keyof PredictionResults].label}
                value={Math.round(val as number)}
                color={STAT_CONFIG[key as keyof PredictionResults].color}
                stroke={STAT_CONFIG[key as keyof PredictionResults].stroke}
              />
            ))}
          </div>
        </section>

        {/* Quests */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white flex items-center gap-2 sm:gap-3">
                <span className="w-1.5 sm:w-2 h-6 sm:h-8 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)]"></span>
                Tailored Daily Strategy
              </h2>
              <p className="text-slate-500 text-[10px] sm:text-xs mt-1 sm:mt-2 font-medium">Synchronized with your Focus: <span className="text-indigo-400">{userStats.currentFocus.join(", ")}</span></p>
            </div>
            <button 
              onClick={syncQuests}
              disabled={isGeneratingQuests}
              className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl border border-indigo-500/30 font-black text-[9px] sm:text-[10px] uppercase tracking-widest transition-all ${isGeneratingQuests ? 'opacity-50 cursor-not-allowed bg-slate-800' : 'bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white'}`}
            >
              {isGeneratingQuests ? 'Recalibrating...' : 'Refresh AI'}
              <ICONS.Zap />
            </button>
          </div>
          <QuestBoard 
            quests={quests} 
            onToggleQuest={handleToggleQuest} 
            isGenerating={isGeneratingQuests}
          />
        </section>

        {/* Network */}
        <section>
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-white flex items-center gap-2 sm:gap-3">
              <span className="w-1.5 sm:w-2 h-6 sm:h-8 bg-pink-500 rounded-full shadow-[0_0_15px_rgba(236,72,153,0.5)]"></span>
              Social Network Influence
            </h2>
          </div>
          {networkStats && (
            <NetworkView 
              stats={networkStats} 
              connections={connections} 
              recommendations={recommendations}
              onAddConnection={handleAddConnection}
            />
          )}
        </section>

        {/* Insights */}
        <section className="bg-gradient-to-br from-slate-800/40 to-indigo-900/10 p-6 sm:p-10 rounded-2xl sm:rounded-[3rem] border border-slate-700/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 sm:w-64 sm:h-64 bg-indigo-500/5 rounded-full blur-[60px] sm:blur-[100px] -mr-16 sm:-mr-32 -mt-16 sm:-mt-32"></div>
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold font-heading mb-4 sm:mb-6 text-white">Algorithmic Insight</h3>
              <div className="space-y-4 sm:space-y-6">
                <div className="p-4 sm:p-6 bg-slate-900/60 rounded-xl sm:rounded-3xl border border-slate-700/50">
                   <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3">
                      <div className="p-1.5 sm:p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                         <ICONS.Chart />
                      </div>
                      <span className="font-bold text-sm sm:text-base text-white">Operating Intelligence</span>
                   </div>
                   <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                      Our engine estimates your current focus efficiency at <span className="text-indigo-400 font-bold">{(stats.focus * 1.2).toFixed(1)}%</span>. 
                      {userStats.lastDiagnosticAt ? ` Last full calibration: ${new Date(userStats.lastDiagnosticAt).toLocaleDateString()}` : ' Initial calibration required for full precision.'}
                   </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {isDiagnosticActive && (
        <DiagnosticFlow 
          userFocus={userStats.currentFocus}
          isFirstTime={userStats.isFirstTime}
          onComplete={handleDiagnosticComplete}
          onCancel={() => !userStats.isFirstTime && setIsDiagnosticActive(false)}
        />
      )}

      <footer className="mt-16 sm:mt-24 border-t border-slate-800/50 py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-slate-800 rounded-lg flex items-center justify-center font-black italic text-[10px] sm:text-sm text-slate-500">L</div>
            <span className="font-bold text-[10px] sm:text-xs text-slate-600 tracking-tight">LIFE RPG ARCHITECTURE &copy; 2024</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
