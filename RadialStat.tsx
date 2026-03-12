
import React, { useEffect, useState, useMemo } from 'react';

interface RadialStatProps {
  value: number;
  label: string;
  color: string;
  stroke: string;
}

const RadialStat: React.FC<RadialStatProps> = ({ value, label, color, stroke }) => {
  const [size, setSize] = useState(120);
  
  const radius = useMemo(() => (size / 2) - 10, [size]);
  const circumference = useMemo(() => 2 * Math.PI * radius, [radius]);
  const offset = useMemo(() => circumference - (Math.max(0, Math.min(100, value)) / 100) * circumference, [value, circumference]);

  useEffect(() => {
    const handleResize = () => {
      setSize(window.innerWidth < 640 ? 100 : 120);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-3 sm:p-4 bg-slate-800/40 rounded-2xl sm:rounded-3xl border border-slate-700/50 backdrop-blur-sm transition-all duration-500 hover:scale-105 hover:bg-slate-800/60 shadow-lg">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90 w-full h-full">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth="6"
            fill="transparent"
            className="text-slate-700/30"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={stroke}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-xl sm:text-2xl font-bold font-heading ${color}`}>{Math.round(value)}</span>
        </div>
      </div>
      <span className="mt-3 text-[10px] sm:text-sm font-black uppercase tracking-widest text-slate-400 text-center">{label}</span>
    </div>
  );
};

export default RadialStat;
