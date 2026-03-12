
import React, { useMemo, useState } from 'react';
import { Recommendation, PredictionResults } from '../types';
import { STAT_CONFIG } from '../constants';

interface SocialGraphProps {
  connections: Recommendation[];
  centrality: number;
}

const SocialGraph: React.FC<SocialGraphProps> = ({ connections, centrality }) => {
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);

  // Define sectors based on STAT_CONFIG
  const sectors = useMemo(() => Object.keys(STAT_CONFIG) as (keyof PredictionResults)[], []);
  
  const nodes = useMemo(() => {
    const center = { x: 200, y: 200 };
    const sectorAngle = (Math.PI * 2) / sectors.length;

    return connections.map((conn, i) => {
      // Assign connection to a sector based on its reason or just rotation
      const sectorIdx = i % sectors.length;
      const statKey = sectors[sectorIdx];
      const startAngle = sectorIdx * sectorAngle;
      
      // Randomize position within sector slice
      const subAngle = startAngle + (Math.random() * 0.4 + 0.3) * sectorAngle;
      const isCore = i < 3; // First 3 are "Core" nodes closer to hub
      const distance = isCore ? 90 : 160;
      
      return {
        ...conn,
        statKey,
        x: center.x + Math.cos(subAngle) * distance,
        y: center.y + Math.sin(subAngle) * distance,
        size: isCore ? 32 : 24,
        isCore,
        color: STAT_CONFIG[statKey].stroke
      };
    });
  }, [connections, sectors]);

  const focusedNode = useMemo(() => 
    nodes.find(n => n.id === focusedNodeId), 
    [nodes, focusedNodeId]
  );

  return (
    <div className="relative w-full aspect-square max-w-[600px] mx-auto group select-none cursor-default bg-slate-950/20 rounded-full">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-indigo-500/5 rounded-full blur-[120px] scale-75 animate-pulse"></div>
      
      <svg 
        viewBox="0 0 400 400" 
        className="w-full h-full relative z-10 overflow-visible"
        onClick={() => setFocusedNodeId(null)}
      >
        <defs>
          <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Sector Dividers (Subtle) */}
        {sectors.map((_, i) => {
          const angle = (i * (Math.PI * 2)) / sectors.length;
          return (
            <line
              key={`div-${i}`}
              x1="200" y1="200"
              x2={200 + Math.cos(angle) * 200}
              y2={200 + Math.sin(angle) * 200}
              stroke="white"
              strokeOpacity="0.03"
              strokeWidth="1"
            />
          );
        })}

        {/* Hierarchical Branching Lines */}
        {nodes.map((node) => (
          <g key={`edge-${node.id}`}>
            <path
              d={`M 200 200 Q ${(200 + node.x) / 2} ${(200 + node.y) / 2} ${node.x} ${node.y}`}
              fill="none"
              stroke={node.color}
              strokeWidth={focusedNodeId === node.id ? "3" : "1.5"}
              strokeOpacity={focusedNodeId === node.id ? "0.8" : "0.3"}
              className="transition-all duration-500"
              filter={focusedNodeId === node.id ? "url(#neonGlow)" : ""}
            />
            {/* Pulsing bit */}
            <circle r="1.5" fill={node.color} filter="url(#neonGlow)">
               <animateMotion 
                dur="3s" 
                repeatCount="indefinite" 
                path={`M 200 200 Q ${(200 + node.x) / 2} ${(200 + node.y) / 2} ${node.x} ${node.y}`}
              />
            </circle>
          </g>
        ))}

        {/* Nodes (Skills style) */}
        {nodes.map((node) => (
          <g 
            key={node.id} 
            className="cursor-pointer group/node"
            onMouseEnter={() => setFocusedNodeId(node.id)}
            onMouseLeave={() => setFocusedNodeId(null)}
          >
            {/* Outer Ring */}
            <circle
              cx={node.x} cy={node.y}
              r={node.size/2 + 4}
              className="fill-slate-900 stroke-white/10 stroke-1"
            />
            {/* Active Core */}
            <circle
              cx={node.x} cy={node.y}
              r={node.size/2}
              fill={focusedNodeId === node.id ? node.color : 'transparent'}
              stroke={node.color}
              strokeWidth="2"
              className="transition-all duration-300"
              filter={focusedNodeId === node.id ? "url(#neonGlow)" : ""}
            />
            {/* Avatar Clip */}
            <defs>
              <clipPath id={`clip-skill-${node.id}`}>
                <circle cx={node.x} cy={node.y} r={node.size/2 - 2} />
              </clipPath>
            </defs>
            <image
              href={node.avatar}
              x={node.x - node.size/2}
              y={node.y - node.size/2}
              height={node.size}
              width={node.size}
              clipPath={`url(#clip-skill-${node.id})`}
              className={`transition-all duration-300 ${focusedNodeId === node.id ? 'brightness-125' : 'grayscale opacity-60'}`}
            />
          </g>
        ))}

        {/* Central Hub (Segmented Skills Ring) */}
        <g className="filter-glow">
          {/* Segmented Border */}
          {sectors.map((stat, i) => {
            const angleSize = (Math.PI * 2) / sectors.length;
            const startAngle = i * angleSize - Math.PI/2;
            const endAngle = startAngle + angleSize;
            const radius = 45;
            
            const x1 = 200 + Math.cos(startAngle) * radius;
            const y1 = 200 + Math.sin(startAngle) * radius;
            const x2 = 200 + Math.cos(endAngle) * radius;
            const y2 = 200 + Math.sin(endAngle) * radius;
            
            return (
              <path
                key={`hub-seg-${i}`}
                d={`M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`}
                fill="none"
                stroke={STAT_CONFIG[stat].stroke}
                strokeWidth="4"
                strokeLinecap="round"
                className="opacity-80"
              />
            );
          })}
          
          <circle cx="200" cy="200" r="38" className="fill-slate-950 stroke-white/5 stroke-1" />
          <text
            x="200" y="202"
            textAnchor="middle"
            className="fill-white font-black text-[8px] uppercase tracking-[0.2em] pointer-events-none"
          >
            PEER HUB
          </text>
        </g>
      </svg>

      {/* Footer UI Decorations (Reference Image Style) */}
      <div className="absolute bottom-4 left-4 flex flex-col items-start gap-2">
         <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-600/20 border border-purple-500/40 rounded-md">
            <div className="w-2 h-2 bg-purple-400 rotate-45"></div>
            <span className="text-[9px] font-black text-purple-200 uppercase tracking-widest">Growth Branches</span>
         </div>
         <div className="flex items-center gap-4 text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-2">
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full border border-slate-600 flex items-center justify-center text-[6px]">B</span> CLOSE</div>
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full border border-slate-600 flex items-center justify-center text-[6px]">L</span> NAVIGATE</div>
         </div>
      </div>

      {/* Available Points Counter */}
      <div className="absolute bottom-4 right-4 bg-white/5 border border-white/10 px-4 py-2 rounded-md backdrop-blur-md">
        <div className="flex items-center gap-3">
           <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Available Potential</span>
           <div className="flex items-center gap-1 text-white">
              <span className="text-sm font-black">{(centrality * 10).toFixed(0)}</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-indigo-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
           </div>
        </div>
      </div>

      {/* Floating Insight Tooltip */}
      {focusedNode && (
        <div 
          className="absolute z-30 pointer-events-none animate-in fade-in zoom-in slide-in-from-bottom-2 duration-300"
          style={{ 
            left: `${(focusedNode.x / 400) * 100}%`, 
            top: `${(focusedNode.y / 400) * 100}%`,
            transform: 'translate(-50%, -120%)'
          }}
        >
          <div className="bg-slate-900 border border-white/10 p-4 rounded-xl shadow-2xl min-w-[200px] ring-1 ring-white/10">
            <div className="flex items-center gap-3 mb-3">
              <img src={focusedNode.avatar} className="w-10 h-10 rounded-lg ring-1 ring-white/20" alt="" />
              <div>
                <h4 className="text-white font-bold text-sm leading-tight">{focusedNode.name}</h4>
                <p className="text-[8px] font-black uppercase text-indigo-400 tracking-widest">{focusedNode.statKey} Link</p>
              </div>
            </div>
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="flex justify-between items-center text-[9px] font-bold">
                 <span className="text-slate-500 uppercase">Synergy Rank</span>
                 <span className="text-emerald-400">Level {focusedNode.mutualFriends + 1}</span>
              </div>
              <p className="text-[10px] text-slate-400 italic line-clamp-2 leading-relaxed">
                {focusedNode.reason}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialGraph;
