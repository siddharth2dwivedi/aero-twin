import React from 'react';

interface DroneIllustrationProps {
  state?: 'idle' | 'receiving' | 'ready';
  size?: number;
  className?: string;
  showScanningBeam?: boolean;
}

export const DroneIllustration: React.FC<DroneIllustrationProps> = ({
  state = 'idle',
  size = 120,
  className = '',
  showScanningBeam = true,
}) => {
  const isSpinning = state === 'receiving' || state === 'ready';

  return (
    <div
      className={`inline-flex flex-col items-center justify-center relative select-none ${className}`}
      style={{ width: size, height: size * 0.9 }}
    >
      <svg
        viewBox="0 0 160 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full text-slate-700"
      >
        {/* Scanning Cone / Frustum Beam in line style when receiving data */}
        {showScanningBeam && state === 'receiving' && (
          <g className="animate-pulse opacity-60">
            <polygon
              points="80,72 18,138 142,138"
              fill="url(#scanGradient)"
              opacity="0.18"
            />
            <line
              x1="80"
              y1="72"
              x2="18"
              y2="138"
              stroke="#0284c7"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <line
              x1="80"
              y1="72"
              x2="142"
              y2="138"
              stroke="#0284c7"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <line
              x1="18"
              y1="138"
              x2="142"
              y2="138"
              stroke="#0284c7"
              strokeWidth="1.5"
            />
          </g>
        )}

        <defs>
          <linearGradient id="scanGradient" x1="80" y1="72" x2="80" y2="138" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0284c7" stopOpacity="0.4" />
            <stop offset="1" stopColor="#0284c7" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Diagonal Arms */}
        {/* Top-Left to Center */}
        <line x1="38" y1="36" x2="80" y2="58" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Top-Right to Center */}
        <line x1="122" y1="36" x2="80" y2="58" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Bottom-Left to Center */}
        <line x1="38" y1="84" x2="80" y2="62" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Bottom-Right to Center */}
        <line x1="122" y1="84" x2="80" y2="62" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />

        {/* Motor Pods */}
        <circle cx="38" cy="36" r="5" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="122" cy="36" r="5" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="38" cy="84" r="5" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="122" cy="84" r="5" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />

        {/* 4 Rotors (Spinning or static based on state) */}
        {/* Rotor 1: Top-Left */}
        <g
          className={isSpinning ? 'origin-[38px_36px]' : ''}
          style={{
            animation: isSpinning ? 'spin 0.35s linear infinite' : 'none',
            transformOrigin: '38px 36px',
          }}
        >
          <ellipse cx="38" cy="36" rx="22" ry="4" fill="#CBD5E1" opacity={isSpinning ? '0.4' : '0.8'} />
          <line x1="18" y1="36" x2="58" y2="36" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* Rotor 2: Top-Right */}
        <g
          className={isSpinning ? 'origin-[122px_36px]' : ''}
          style={{
            animation: isSpinning ? 'spin 0.35s linear infinite reverse' : 'none',
            transformOrigin: '122px 36px',
          }}
        >
          <ellipse cx="122" cy="36" rx="22" ry="4" fill="#CBD5E1" opacity={isSpinning ? '0.4' : '0.8'} />
          <line x1="102" y1="36" x2="142" y2="36" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* Rotor 3: Bottom-Left */}
        <g
          className={isSpinning ? 'origin-[38px_84px]' : ''}
          style={{
            animation: isSpinning ? 'spin 0.35s linear infinite reverse' : 'none',
            transformOrigin: '38px 84px',
          }}
        >
          <ellipse cx="38" cy="84" rx="22" ry="4" fill="#CBD5E1" opacity={isSpinning ? '0.4' : '0.8'} />
          <line x1="18" y1="84" x2="58" y2="84" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* Rotor 4: Bottom-Right */}
        <g
          className={isSpinning ? 'origin-[122px_84px]' : ''}
          style={{
            animation: isSpinning ? 'spin 0.35s linear infinite' : 'none',
            transformOrigin: '122px 84px',
          }}
        >
          <ellipse cx="122" cy="84" rx="22" ry="4" fill="#CBD5E1" opacity={isSpinning ? '0.4' : '0.8'} />
          <line x1="102" y1="84" x2="142" y2="84" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* Main Central Aerodynamic Fuselage */}
        <rect
          x="66"
          y="44"
          width="28"
          height="32"
          rx="8"
          fill="#F8FAFC"
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Top Antenna / Sensor Dome */}
        <circle cx="80" cy="50" r="3.5" fill="#475569" />

        {/* Gimbal Camera housing underneath */}
        <circle cx="80" cy="70" r="7" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />

        {/* Distinguishing Accent Camera Ring */}
        <circle cx="80" cy="70" r="5" stroke="#0284c7" strokeWidth="1.8" />

        {/* Dark Camera Optic Center */}
        <circle cx="80" cy="70" r="2.5" fill="#0284c7" />

        {/* GNSS Status Indicator Dot */}
        <circle
          cx="80"
          cy="40"
          r="2.2"
          fill={state === 'ready' ? '#10B981' : state === 'receiving' ? '#0284c7' : '#94A3B8'}
        />
      </svg>
    </div>
  );
};

