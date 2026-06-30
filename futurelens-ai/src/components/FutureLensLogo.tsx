import React from 'react';

interface FutureLensLogoProps {
  size?: number; // width and height in px
  className?: string;
  showText?: boolean;
  textClassName?: string;
  taglineClassName?: string;
  light?: boolean;
}

export const FutureLensLogo: React.FC<FutureLensLogoProps> = ({
  size = 32,
  className = '',
  showText = false,
  textClassName = 'text-white font-bold text-xl tracking-tight',
  taglineClassName = 'text-slate-400 text-xxs font-medium tracking-wide mt-0.5',
  light = false,
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div 
        className="relative flex items-center justify-center flex-shrink-0"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full transform transition-transform hover:scale-105 duration-300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* High-end linear and radial gradients */}
            <linearGradient id="path-grad-indigo" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            
            <linearGradient id="path-grad-cyan" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>

            <linearGradient id="path-grad-emerald" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>

            <linearGradient id="star-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
            
            <radialGradient id="glow-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient Glow */}
          <circle cx="50" cy="50" r="45" fill="url(#glow-grad)" />

          {/* Futuristic Compass / Lens Outer Ring */}
          <circle 
            cx="50" 
            cy="50" 
            r="42" 
            stroke={light ? "#94A3B8" : "#334155"} 
            strokeWidth="1.5" 
            strokeDasharray="4 3" 
            className="opacity-40"
          />
          <circle 
            cx="50" 
            cy="50" 
            r="46" 
            stroke={light ? "#CBD5E1" : "#1E293B"} 
            strokeWidth="0.5" 
            className="opacity-30"
          />

          {/* Core Navigation Cross-Hairs */}
          <line x1="50" y1="15" x2="50" y2="25" stroke={light ? "#64748B" : "#475569"} strokeWidth="1" strokeLinecap="round" className="opacity-50" />
          <line x1="50" y1="75" x2="50" y2="85" stroke={light ? "#64748B" : "#475569"} strokeWidth="1" strokeLinecap="round" className="opacity-50" />
          <line x1="15" y1="50" x2="25" y2="50" stroke={light ? "#64748B" : "#475569"} strokeWidth="1" strokeLinecap="round" className="opacity-50" />
          <line x1="75" y1="50" x2="85" y2="50" stroke={light ? "#64748B" : "#475569"} strokeWidth="1" strokeLinecap="round" className="opacity-50" />

          {/* Three Branching Timelines Merging into a Single Future */}
          {/* Timeline 1: Bottom Left to Center */}
          <path 
            d="M 18 72 C 30 72, 42 64, 50 48" 
            stroke="url(#path-grad-indigo)" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            fill="none" 
          />
          {/* Timeline 2: Center Left to Center */}
          <path 
            d="M 22 50 C 32 52, 42 50, 50 48" 
            stroke="url(#path-grad-cyan)" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            fill="none" 
          />
          {/* Timeline 3: Bottom Center to Center */}
          <path 
            d="M 50 82 C 50 70, 50 58, 50 48" 
            stroke="url(#path-grad-emerald)" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            fill="none" 
          />

          {/* The Sharp Navigation Star (Destination & Direction) */}
          {/* Beautiful 4-Pointed Compass Star */}
          <path 
            d="M 50 24 L 54.5 41.5 L 72 46 L 54.5 50.5 L 50 68 L 45.5 50.5 L 28 46 L 45.5 41.5 Z" 
            fill="url(#star-grad)" 
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={textClassName}>FutureLens AI</span>
          <span className={taglineClassName}>See Tomorrow. Decide Today.</span>
        </div>
      )}
    </div>
  );
};
