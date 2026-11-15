import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Check, Sparkles, Sliders } from 'lucide-react';

export const Stage6BundleAdjustment: React.FC = () => {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isOptimized, setIsOptimized] = useState(true);
  const [reprojectionError, setReprojectionError] = useState(0.62); // px
  const [jitterPhase, setJitterPhase] = useState(false);
  const [toggleMode, setToggleMode] = useState<'after' | 'before'>('after');

  // Trigger Bundle Adjustment Optimization simulation
  const handleOptimize = () => {
    setIsOptimizing(true);
    setJitterPhase(true);
    setReprojectionError(1.84);
    setToggleMode('after');

    const startTime = performance.now();
    const duration = 1800; // 1.8s

    const step = (timestamp: number) => {
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);

      // Reprojection error counts down smoothly from 1.84 to 0.62 px
      const err = 1.84 - (1.84 - 0.62) * Math.pow(progress, 0.7);
      setReprojectionError(parseFloat(err.toFixed(2)));

      // Jitter phase ends after 600ms, then eases into settled position
      if (elapsed > 600) {
        setJitterPhase(false);
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setIsOptimizing(false);
        setIsOptimized(true);
        setReprojectionError(0.62);
      }
    };

    requestAnimationFrame(step);
  };

  const handleToggleBeforeAfter = (mode: 'before' | 'after') => {
    setToggleMode(mode);
    if (mode === 'before') {
      setReprojectionError(1.84);
      setJitterPhase(true);
    } else {
      setReprojectionError(0.62);
      setJitterPhase(false);
    }
  };

  // Simulated camera poses for visualization
  const poses = [
    { id: 1, x: 20, y: 35, jitterX: -4, jitterY: 5 },
    { id: 2, x: 35, y: 25, jitterX: 6, jitterY: -4 },
    { id: 3, x: 50, y: 30, jitterX: -5, jitterY: 6 },
    { id: 4, x: 65, y: 22, jitterX: 4, jitterY: -6 },
    { id: 5, x: 80, y: 38, jitterX: -6, jitterY: 4 },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              STAGE 6
            </span>
            <h3 className="text-sm font-semibold text-slate-800">
              Sensor Fusion & Bundle Adjustment
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Levenberg-Marquardt non-linear joint pose & landmark optimization with GNSS RTK priors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Before / After toggle */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-medium text-slate-600">
            <button
              onClick={() => handleToggleBeforeAfter('before')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                toggleMode === 'before'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              Before (Unrefined)
            </button>
            <button
              onClick={() => handleToggleBeforeAfter('after')}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                toggleMode === 'after'
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              After (Settled)
            </button>
          </div>

          <button
            onClick={handleOptimize}
            disabled={isOptimizing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-medium rounded-lg cursor-pointer transition-colors shadow-xs"
          >
            {isOptimizing ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isOptimizing ? 'Refining...' : 'Run Optimization'}</span>
          </button>
        </div>
      </div>

      {/* Metrics Banner with Synchronized Number Tweening */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">
            Mean Reprojection Error
          </span>
          <div className="text-lg font-bold font-mono text-slate-900 tabular-nums flex items-baseline gap-1.5">
            <span>{reprojectionError.toFixed(2)} px</span>
            {toggleMode === 'after' && (
              <span className="text-xs font-semibold text-emerald-600 font-sans">
                (-66.3%)
              </span>
            )}
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">
            GNSS RTK Residual
          </span>
          <div className="text-lg font-bold font-mono text-slate-900 tabular-nums">
            {toggleMode === 'after' ? '0.024 m' : '0.142 m'}
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">
            Solver Convergence
          </span>
          <div className="text-lg font-bold font-sans text-emerald-700 flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            <span>Optimal</span>
          </div>
        </div>
      </div>

      {/* Interactive 2D Pose & Landmark Settling Canvas */}
      <div className="relative w-full h-48 rounded-lg bg-slate-900 overflow-hidden border border-slate-800 p-4 flex items-center justify-center select-none">
        <div className="absolute top-2 left-3 text-[10px] font-mono text-slate-400">
          Camera Frustums & Landmark Triangulation
        </div>
        <div className="absolute bottom-2 right-3 text-[9px] font-mono text-slate-500">
          {jitterPhase ? 'LM Jittering & Covariance Evaluation...' : 'Posed Eased to Global Minimum'}
        </div>

        {/* SVG showing cameras settling */}
        <svg className="w-full h-full">
          {poses.map((p) => {
            const currentX = jitterPhase || toggleMode === 'before' ? p.x + p.jitterX : p.x;
            const currentY = jitterPhase || toggleMode === 'before' ? p.y + p.jitterY : p.y;

            return (
              <g
                key={p.id}
                className="transition-all duration-500 ease-out"
                style={{
                  transform: `translate(${currentX}%, ${currentY}%)`,
                }}
              >
                {/* Ray to central landmark */}
                <line
                  x1="0"
                  y1="0"
                  x2={50 - currentX + '%'}
                  y2={70 - currentY + '%'}
                  stroke="#0284c7"
                  strokeWidth="1"
                  strokeOpacity={toggleMode === 'after' ? 0.4 : 0.8}
                  strokeDasharray={toggleMode === 'before' ? '3 3' : 'none'}
                />

                {/* Camera icon/pyramid */}
                <polygon
                  points="0,-8 7,6 -7,6"
                  fill={toggleMode === 'after' ? '#0284c7' : '#ef4444'}
                  opacity={0.9}
                />
                <circle cx="0" cy="0" r="2" fill="#ffffff" />
              </g>
            );
          })}

          {/* Central Ground Landmark Point */}
          <circle cx="50%" cy="70%" r="5" fill="#10b981" />
          <circle cx="50%" cy="70%" r="9" fill="none" stroke="#10b981" strokeWidth="1" opacity={0.6} />
        </svg>
      </div>
    </div>
  );
};

