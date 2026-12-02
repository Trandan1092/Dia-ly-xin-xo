import React from 'react';

interface CompassScoreBadgeProps {
  score: number;
  size?: number;
}

export const CompassScoreBadge: React.FC<CompassScoreBadgeProps> = ({
  score,
  size = 176
}) => {
  const formattedScore = score.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  const degreeTicks = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Điểm số ${formattedScore} trên 10 điểm`}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {/* Outer subtle halo */}
        <circle
          cx="100"
          cy="100"
          r="94"
          fill="#EFF3F4"
          stroke="#BFCBCE"
          strokeWidth="1.2"
        />

        {/* Terracotta compass degree ring */}
        <circle
          cx="100"
          cy="100"
          r="84"
          fill="none"
          stroke="#C85A32"
          strokeWidth="2.5"
          strokeDasharray="3 3"
        />

        {degreeTicks.map((deg) => {
          const isMajor = deg % 90 === 0;
          const isMid = deg % 30 === 0;
          const r1 = isMajor ? 75 : isMid ? 78 : 80;
          const r2 = 84;
          const rad = (deg * Math.PI) / 180;
          const x1 = 100 + r1 * Math.cos(rad);
          const y1 = 100 + r1 * Math.sin(rad);
          const x2 = 100 + r2 * Math.cos(rad);
          const y2 = 100 + r2 * Math.sin(rad);
          return (
            <line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isMajor ? '#C85A32' : '#B47B2B'}
              strokeWidth={isMajor ? '2.2' : '1'}
            />
          );
        })}

        {/* Cardinal compass needle points */}
        <polygon points="100,6 96,17 104,17" fill="#C85A32" />
        <polygon points="100,194 96,183 104,183" fill="#0F4C5C" />
        <polygon points="6,100 17,96 17,104" fill="#0F4C5C" />
        <polygon points="194,100 183,96 183,104" fill="#0F4C5C" />

        {/* Deep Ocean Core */}
        <circle cx="100" cy="100" r="68" fill="#0F4C5C" />
        <circle
          cx="100"
          cy="100"
          r="63"
          fill="none"
          stroke="rgba(239, 243, 244, 0.2)"
          strokeWidth="1"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="font-mono-tabular text-3xl sm:text-4xl font-bold tracking-tight text-[#EFF3F4] leading-none">
          {formattedScore}
        </span>
        <span className="mt-1.5 font-mono-tabular text-[11px] font-semibold tracking-widest text-[#F3D5B5]">
          / 10 ĐIỂM
        </span>
      </div>
    </div>
  );
};
