import React, { useState } from 'react';
import { PipelineTimeline } from '../pipeline/PipelineTimeline';
import { Layers, CheckCircle2, Play, Cpu, ShieldCheck } from 'lucide-react';

interface PipelineScreenProps {
  reduceMotion: boolean;
  onNavigateToViewer: () => void;
}

export const PipelineScreen: React.FC<PipelineScreenProps> = ({
  reduceMotion,
  onNavigateToViewer,
}) => {
  const [activeStage, setActiveStage] = useState(3);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              PIPELINE EXECUTION
            </span>
            <h1 className="text-sm font-semibold text-slate-800">
              Photogrammetric Pipeline Inspection & Stage Motion
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Every animation corresponds to the mathematical stages of Structure-from-Motion, bundle adjustment, and dense reconstruction.
          </p>
        </div>

        <button
          onClick={onNavigateToViewer}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors shadow-xs"
        >
          <Layers className="w-4 h-4" />
          <span>View Final 3D Model</span>
        </button>
      </div>

      {/* Main Interactive Pipeline Timeline */}
      <PipelineTimeline
        activeStageId={activeStage}
        onSelectStage={setActiveStage}
      />
    </div>
  );
};

