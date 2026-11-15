import React, { useState, useEffect } from 'react';
import { MOCK_KEYFRAMES } from '../../data/mockFlightData';
import { KeyframeData } from '../../types';
import { CheckCircle2, XCircle, Play, RotateCcw, Filter } from 'lucide-react';

interface Stage3KeyframeScannerProps {
  onHoverKeyframe?: (kf: KeyframeData | null) => void;
  onSelectKeyframe?: (kf: KeyframeData) => void;
  selectedKeyframeId?: string;
}

export const Stage3KeyframeScanner: React.FC<Stage3KeyframeScannerProps> = ({
  onHoverKeyframe,
  onSelectKeyframe,
  selectedKeyframeId,
}) => {
  const [scanProgress, setScanProgress] = useState(0); // 0 to 100%
  const [isScanning, setIsScanning] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'selected' | 'rejected'>('all');

  // Trigger left-to-right scan
  useEffect(() => {
    let animId: number;
    let start: number | null = null;
    const duration = 2400; // 2.4s scan

    if (isScanning) {
      const step = (timestamp: number) => {
        if (!start) start = timestamp;
        const progress = Math.min(100, ((timestamp - start) / duration) * 100);
        setScanProgress(progress);
        if (progress < 100) {
          animId = requestAnimationFrame(step);
        } else {
          setIsScanning(false);
        }
      };
      animId = requestAnimationFrame(step);
    }

    return () => cancelAnimationFrame(animId);
  }, [isScanning]);

  const handleStartScan = () => {
    setScanProgress(0);
    setIsScanning(true);
  };

  const filteredFrames = MOCK_KEYFRAMES.filter((kf) => {
    if (filterMode === 'selected') return kf.status === 'selected';
    if (filterMode === 'rejected') return kf.status === 'rejected';
    return true;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
      {/* Stage Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              STAGE 3
            </span>
            <h3 className="text-sm font-semibold text-slate-800">
              Adaptive Keyframe Selection Scanner
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Left-to-right frame analysis filtering blurry, redundant, and high-yaw motion frames.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter toggle */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-medium text-slate-600">
            {(['all', 'selected', 'rejected'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-2.5 py-1 rounded-md capitalize cursor-pointer transition-colors ${
                  filterMode === mode ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={handleStartScan}
            disabled={isScanning}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-medium rounded-lg cursor-pointer transition-colors shadow-xs"
          >
            {isScanning ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isScanning ? 'Scanning...' : 'Scan Frames'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Frame Timeline Strip */}
      <div className="relative pt-2 pb-4 overflow-x-auto">
        {/* Scanning laser line */}
        {isScanning && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-sky-500 z-20 pointer-events-none shadow-[0_0_8px_rgba(2,132,199,0.5)]"
            style={{ left: `${scanProgress}%` }}
          >
            <div className="w-2 h-2 -ml-[3px] bg-sky-600 rounded-full" />
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 min-w-[700px]">
          {filteredFrames.map((kf, idx) => {
            const framePercent = (idx / (filteredFrames.length - 1)) * 100;
            const isScanned = scanProgress >= framePercent || !isScanning;
            const isSelected = kf.status === 'selected';
            const isActive = selectedKeyframeId === kf.id;

            return (
              <div
                key={kf.id}
                onMouseEnter={() => onHoverKeyframe?.(kf)}
                onMouseLeave={() => onHoverKeyframe?.(null)}
                onClick={() => onSelectKeyframe?.(kf)}
                className={`relative rounded-lg p-2.5 border transition-all duration-200 cursor-pointer text-left select-none ${
                  !isScanned
                    ? 'opacity-30 border-slate-200'
                    : isSelected
                    ? `bg-white border-sky-400 ring-2 ring-sky-100 shadow-sm -translate-y-1`
                    : `bg-slate-50/80 border-slate-200 opacity-60 grayscale-30`
                } ${isActive ? 'ring-2 ring-sky-600 border-sky-600' : ''}`}
              >
                {/* Simulated frame thumbnail */}
                <div className="relative w-full h-20 rounded bg-slate-800 overflow-hidden mb-2 flex items-center justify-center">
                  <div
                    className="absolute inset-0 opacity-60"
                    style={{
                      background: `linear-gradient(${kf.pose.rotation[1]}deg, #1e293b 0%, #0f172a 100%)`,
                    }}
                  />
                  <div className="z-10 text-[10px] font-mono text-slate-300 font-semibold">
                    {kf.id}
                  </div>
                  {/* Status badge in top-right */}
                  <div className="absolute top-1 right-1">
                    {isSelected ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400" />
                    )}
                  </div>
                  <div className="absolute bottom-1 left-1.5 text-[8px] font-mono text-slate-400">
                    FRM #{kf.frameIndex}
                  </div>
                </div>

                {/* Metrics */}
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-500">Sharpness:</span>
                    <span
                      className={`font-semibold ${
                        kf.sharpness > 350 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {kf.sharpness}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-500">Overlap:</span>
                    <span className="font-medium text-slate-700">{kf.overlapPercent}%</span>
                  </div>

                  {/* Rejection Chip */}
                  {!isSelected && kf.rejectionReason && (
                    <div className="mt-1.5 text-[10px] bg-rose-50 text-rose-700 border border-rose-200/60 rounded px-1.5 py-0.5 line-clamp-1" title={kf.rejectionReason}>
                      {kf.rejectionReason}
                    </div>
                  )}

                  {/* Selected Chip */}
                  {isSelected && (
                    <div className="mt-1.5 text-[10px] bg-sky-50 text-sky-700 border border-sky-200/60 rounded px-1.5 py-0.5 font-medium flex items-center justify-between">
                      <span>Inlier Pose</span>
                      <span className="font-mono">{kf.matchedFeaturesCount} pts</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

