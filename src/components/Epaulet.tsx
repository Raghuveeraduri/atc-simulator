'use client';

import React from 'react';

interface EpauletProps {
  level: number;
  className?: string;
}

export default function Epaulet({ level, className = '' }: EpauletProps) {
  // Determine stripe count based on level
  // 1 Stripe: Level 1-3
  // 2 Stripes: Level 4-5
  // 3 Stripes: Level 6-7
  // 4 Stripes: Level 8-10
  const stripesCount = level >= 8 ? 4 : level >= 6 ? 3 : level >= 4 ? 2 : 1;

  return (
    <div 
      className={`relative flex flex-col items-center justify-end p-2 pb-3.5 bg-gradient-to-b from-[#141416] to-[#08080a] border border-[#3a3a3f] rounded-[2px] shadow-2xl select-none group transition-all duration-300 hover:border-amber-500/40 ${className}`} 
      style={{ 
        width: '44px',
        height: '72px',
        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.9), 0 4px 12px rgba(0,0,0,0.5)'
      }}
    >
      {/* Top epaulet button */}
      <div className="absolute top-2 w-2 h-2 rounded-full bg-[#1e1e21] border border-[#44444a] shadow-inner flex items-center justify-center">
        <div className="w-0.5 h-0.5 rounded-full bg-[#8a8a8f] opacity-80" />
      </div>

      {/* Internal stitching/accents */}
      <div className="absolute inset-1 border border-dashed border-[#222225] rounded-[1px] pointer-events-none" />

      {/* Stripe Container */}
      <div className="w-full flex flex-col items-center gap-1 z-10">
        {Array.from({ length: stripesCount }).map((_, idx) => (
          <div
            key={idx}
            className="w-full h-1.5 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 border-t border-amber-300/30 border-b border-amber-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.4),0_0_6px_rgba(245,158,11,0.25)] rounded-[1px]"
            title={`Stripe ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
