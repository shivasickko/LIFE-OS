
import React from 'react';
import { Recommendation, NetworkStats } from '../types';
import SocialGraph from './SocialGraph';

interface NetworkViewProps {
  stats: NetworkStats;
  connections: Recommendation[];
  recommendations: Recommendation[];
  onAddConnection: (peer: Recommendation) => void;
}

const NetworkView: React.FC<NetworkViewProps> = ({ stats, connections, recommendations, onAddConnection }) => {
  return (
    <div className="flex flex-col gap-12">
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-4">
        <div>
          <div className="flex items-center gap-4 mb-4">
             <div className="px-4 py-1.5 bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Network Live</span>
             </div>
             <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Map Density: {(stats.density * 100).toFixed(1)}%</div>
          </div>
          <h2 className="text-3xl font-bold font-heading text-white">Social Architecture</h2>
          <p className="text-slate-500 mt-2">Hierarchical mapping of your social potential and behavioral influence.</p>
        </div>
        
        <div className="flex gap-4">
           <div className="text-right">
              <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Global Centrality</div>
              <div className="text-2xl font-bold font-heading text-indigo-400">{(stats.centrality * 100).toFixed(0)}%</div>
           </div>
           <div className="w-px h-10 bg-slate-800"></div>
           <div className="text-right">
              <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Total Peer Nodes</div>
              <div className="text-2xl font-bold font-heading text-white">{stats.totalUsers.toLocaleString()}</div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Social Graph Primary Visualization */}
        <div className="lg:col-span-8 bg-black/40 p-2 sm:p-8 rounded-[3rem] border border-white/5 relative overflow-hidden flex flex-col items-center min-h-[500px] justify-center shadow-inner">
          {/* Top category navigation style from reference image */}
          <div className="absolute top-8 left-0 right-0 flex justify-center items-center gap-12 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">
             <span className="hover:text-white transition-colors cursor-pointer">Progression</span>
             <span className="text-white border-b-2 border-indigo-500 pb-2">Links</span>
             <span className="hover:text-white transition-colors cursor-pointer">Statistics</span>
          </div>
          
          <SocialGraph connections={connections} centrality={stats.centrality} />
        </div>

        {/* Peer Discovery Feed */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900/40 p-8 rounded-[3rem] border border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -mr-16 -mt-16"></div>
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <h3 className="text-xl font-bold font-heading text-white">Potential Links</h3>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Discovery</span>
            </div>

            <div className="space-y-4 relative z-10">
              {recommendations.length > 0 ? (
                recommendations.map((rec) => (
                  <div key={rec.id} className="group flex items-center justify-between p-4 bg-slate-950/40 rounded-2xl border border-white/5 transition-all hover:border-indigo-500/50 hover:bg-slate-900/60 shadow-lg">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img src={rec.avatar} alt={rec.name} className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/10 group-hover:ring-indigo-500/50 transition-all" />
                      </div>
                      <div>
                        <div className="font-bold text-white group-hover:text-indigo-300 transition-colors text-sm">{rec.name}</div>
                        <div className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">
                          {rec.mutualFriends} Mutual • {rec.reason}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => onAddConnection(rec)}
                      className="p-2.5 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white rounded-xl transition-all active:scale-95 border border-indigo-600/20"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center">
                  <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Convergence Complete</p>
                </div>
              )}
            </div>

            {recommendations.length > 0 && (
              <div className="mt-8 p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                <p className="text-[10px] text-indigo-300/80 leading-relaxed font-medium">
                  <span className="font-black text-indigo-400 mr-1 uppercase tracking-tighter">System Insight:</span>
                  Establishing these links increases your <span className="text-white font-bold">Network Resilience</span> by roughly 4.2 points.
                </p>
              </div>
            )}
          </div>

          {/* Influence Status Card */}
          <div className="bg-gradient-to-br from-indigo-500/10 to-transparent p-8 rounded-[3rem] border border-white/5 flex flex-col gap-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Network Identity</div>
                <div className="text-xl font-bold font-heading text-white">Central Hub</div>
              </div>
              <div className="w-10 h-10 rounded-full border-4 border-indigo-500/20 flex items-center justify-center">
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
              </div>
            </div>
            
            <div className="space-y-4">
               <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-slate-500 uppercase">Influence Rank</span>
                  <span className="text-white">TOP 2%</span>
               </div>
               <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: '92%' }}></div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkView;
