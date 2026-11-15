import React, { useState } from 'react';
import { Play, RotateCcw, AlertTriangle, ShieldCheck, Info } from 'lucide-react';
import { AI_INSPECTION_FLAGS } from '../../data/mockFlightData';
import { AIAnnotation } from '../../types';

interface Stage8QualityCheckerProps {
  onTriggerWipe?: () => void;
  onSelectZone?: (zone: AIAnnotation) => void;
}

export const Stage8QualityChecker: React.FC<Stage8QualityCheckerProps> = ({
  onTriggerWipe,
  onSelectZone,
}) => {
  const [isWiping, setIsWiping] = useState(false);
  const [hasWiped, setHasWiped] = useState(false);
  const [pulsing, setPulsing] = useState(false);

  const lowConfidenceZones = AI_INSPECTION_FLAGS.filter(
    (f) => f.confidence < 0.6 || f.severity === 'high'
  );

  const handleRunQualitySweep = () => {
    setIsWiping(true);
    setPulsing(false);
    onTriggerWipe?.();

    setTimeout(() => {
      setIsWiping(false);
      setHasWiped(true);
      // Low-confidence zones pulse ONCE (single pulse, not repeating)
      setPulsing(true);
      setTimeout(() => {
        setPulsing(false); // Settle into static highlight
      }, 1200);
    }, 1800);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              STAGE 8
            </span>
            <h3 className="text-sm font-semibold text-slate-800">
              Photogrammetric Quality & Confidence Heatmap
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Volumetric stereo covariance sweep across model geometry detecting occlusion and specular glare.
          </p>
        </div>

        <button
          onClick={handleRunQualitySweep}
          disabled={isWiping}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-medium rounded-lg cursor-pointer transition-colors shadow-xs"
        >
          {isWiping ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isWiping ? 'Wiping Heatmap...' : 'Trigger Wipe Transition'}</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">
            Mean Scene Confidence
          </span>
          <div className="text-lg font-bold font-mono text-emerald-700 tabular-nums">
            94.2% <span className="text-xs font-normal text-slate-500 font-sans">(High Precision)</span>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">
            Flagged Inspection Hotspots
          </span>
          <div className="text-lg font-bold font-mono text-amber-600 tabular-nums">
            {lowConfidenceZones.length} Zones
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
          <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">
            Absolute Georef Accuracy
          </span>
          <div className="text-lg font-bold font-mono text-slate-900 tabular-nums">
            ± 2.4 cm <span className="text-xs text-emerald-600 font-sans font-medium">RTK Validated</span>
          </div>
        </div>
      </div>

      {/* Flagged Zones Cards with Single Pulse alert then static highlight */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-700 flex items-center justify-between">
          <span>Flagged Zones Requiring Human Review:</span>
          <span className="text-[11px] font-normal text-slate-500">
            Click to fly-to position in 3D
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {lowConfidenceZones.map((zone) => (
            <div
              key={zone.id}
              onClick={() => onSelectZone?.(zone)}
              className={`p-3 rounded-lg border text-left cursor-pointer transition-all duration-300 ${
                pulsing
                  ? 'border-amber-500 ring-4 ring-amber-200 bg-amber-50 scale-[1.02]'
                  : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-800">{zone.title}</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                  {(zone.confidence * 100).toFixed(0)}% conf
                </span>
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-2 mb-1.5">{zone.description}</p>
              {zone.measurements && (
                <div className="text-[10px] font-mono text-slate-600 bg-slate-50 rounded px-1.5 py-0.5 border border-slate-100 truncate">
                  {zone.measurements}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

