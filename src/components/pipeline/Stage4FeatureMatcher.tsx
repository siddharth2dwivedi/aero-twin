import React, { useState, useEffect } from 'react';
import { MOCK_FEATURE_MATCHES } from '../../data/mockFlightData';
import { Play, RotateCcw, Zap } from 'lucide-react';

export const Stage4FeatureMatcher: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0); // 0 to MOCK_FEATURE_MATCHES.length
  const [isPlaying, setIsPlaying] = useState(false);
  const [tweenMatches, setTweenMatches] = useState(2450);

  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setActiveStep((prev) => {
          if (prev >= MOCK_FEATURE_MATCHES.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 160); // duration-fast step
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleReplay = () => {
    setActiveStep(0);
    setIsPlaying(true);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              STAGE 4
            </span>
            <h3 className="text-sm font-semibold text-slate-800">
              SuperPoint & LightGlue Feature Matching
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Sequential epipolar stroke correlation between keyframe pairs KF-004 and KF-005.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1">
            <span className="text-slate-500">Inliers: </span>
            <span className="font-semibold text-slate-900">
              {Math.min(tweenMatches, Math.round((activeStep / MOCK_FEATURE_MATCHES.length) * 2450))}
            </span>
            <span className="text-emerald-600 font-medium ml-1.5">(94.2%)</span>
          </div>

          <button
            onClick={handleReplay}
            disabled={isPlaying}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-medium rounded-lg cursor-pointer transition-colors shadow-xs"
          >
            {isPlaying ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Matching...' : 'Play Matching'}</span>
          </button>
        </div>
      </div>

      {/* Side-by-side Dual Frame Canvas with Vector Match Lines */}
      <div className="relative w-full h-64 sm:h-72 rounded-lg bg-slate-900 overflow-hidden border border-slate-800 flex items-center justify-center">
        {/* Frame A: KF-004 (Left) */}
        <div className="w-1/2 h-full border-r border-slate-800 relative p-3 flex flex-col justify-between">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 z-10">
            <span className="px-1.5 py-0.5 bg-slate-800 rounded font-semibold text-sky-400">
              Keyframe KF-004
            </span>
            <span>t = 3.4s</span>
          </div>
          {/* Subtle simulated roof texture */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 opacity-90" />
          <div className="z-10 text-[9px] font-mono text-slate-500">
            Focal: 24mm · Pitch: -46°
          </div>
        </div>

        {/* Frame B: KF-005 (Right) */}
        <div className="w-1/2 h-full relative p-3 flex flex-col justify-between">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 z-10">
            <span className="px-1.5 py-0.5 bg-slate-800 rounded font-semibold text-sky-400">
              Keyframe KF-005
            </span>
            <span>t = 4.6s</span>
          </div>
          {/* Subtle simulated roof texture */}
          <div className="absolute inset-0 bg-gradient-to-bl from-slate-800 to-slate-900 opacity-90" />
          <div className="z-10 text-[9px] font-mono text-slate-500">
            Focal: 24mm · Pitch: -44°
          </div>
        </div>

        {/* SVG Match Strokes Overlay spanning both frames */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
          {MOCK_FEATURE_MATCHES.map((match, idx) => {
            const isVisible = idx <= activeStep;
            if (!isVisible) return null;

            // Frame A is on the left half (0% to 50% width)
            // Frame B is on the right half (50% to 100% width)
            const x1Percent = match.ptA[0] * 0.5;
            const y1Percent = match.ptA[1];
            const x2Percent = 50 + match.ptB[0] * 0.5;
            const y2Percent = match.ptB[1];

            return (
              <g key={match.id}>
                {/* Thin animated stroke line between matching points */}
                <line
                  x1={`${x1Percent}%`}
                  y1={`${y1Percent}%`}
                  x2={`${x2Percent}%`}
                  y2={`${y2Percent}%`}
                  stroke="#0284c7"
                  strokeWidth="1.2"
                  strokeOpacity={0.8}
                  strokeDasharray="200"
                  strokeDashoffset="0"
                  className="transition-all duration-300"
                />

                {/* Keypoint circle on Frame A */}
                <circle
                  cx={`${x1Percent}%`}
                  cy={`${y1Percent}%`}
                  r="3.5"
                  fill="#0284c7"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />

                {/* Keypoint circle on Frame B */}
                <circle
                  cx={`${x2Percent}%`}
                  cy={`${y2Percent}%`}
                  r="3.5"
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

