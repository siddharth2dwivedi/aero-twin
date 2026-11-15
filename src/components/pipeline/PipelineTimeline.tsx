import React, { useState } from 'react';
import { PIPELINE_STAGES } from '../../data/mockFlightData';
import { PipelineStageInfo } from '../../types';
import { CheckCircle2, Clock, ChevronRight, Play, Layers } from 'lucide-react';
import { Stage3KeyframeScanner } from './Stage3KeyframeScanner';
import { Stage4FeatureMatcher } from './Stage4FeatureMatcher';
import { Stage6BundleAdjustment } from './Stage6BundleAdjustment';
import { Stage7DenseReconstruction } from './Stage7DenseReconstruction';
import { Stage8QualityChecker } from './Stage8QualityChecker';

interface PipelineTimelineProps {
  activeStageId?: number;
  onSelectStage?: (id: number) => void;
  onTriggerHeatmapWipe?: () => void;
  onDenseStageChange?: (st: 'sparse' | 'dense' | 'mesh' | 'textured') => void;
}

export const PipelineTimeline: React.FC<PipelineTimelineProps> = ({
  activeStageId = 3,
  onSelectStage,
  onTriggerHeatmapWipe,
  onDenseStageChange,
}) => {
  const [selectedStage, setSelectedStage] = useState<number>(activeStageId);

  const handleStageSelect = (id: number) => {
    setSelectedStage(id);
    onSelectStage?.(id);
  };

  return (
    <div className="space-y-4">
      {/* 8-Stage Progress Overview Grid */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              AeroTwin End-to-End Reconstruction Pipeline
            </h2>
          </div>
          <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-medium">
            8 / 8 Stages Completed (44.2s total)
          </span>
        </div>

        {/* Stages Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {PIPELINE_STAGES.map((st) => {
            const isSelected = selectedStage === st.id;
            return (
              <button
                key={st.id}
                onClick={() => handleStageSelect(st.id)}
                className={`p-2 rounded-lg border text-left cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? 'bg-sky-50/70 border-sky-400 ring-2 ring-sky-200 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                  <span className="font-semibold text-sky-700">ST-0{st.id}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                </div>
                <div className="text-[11px] font-semibold text-slate-800 line-clamp-1">
                  {st.name}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-1">{st.duration}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Stage Deep-Dive Animation Widget */}
      <div className="transition-motion-base">
        {selectedStage === 3 && <Stage3KeyframeScanner />}
        {selectedStage === 4 && <Stage4FeatureMatcher />}
        {selectedStage === 6 && <Stage6BundleAdjustment />}
        {selectedStage === 7 && (
          <Stage7DenseReconstruction onStageChange={onDenseStageChange} />
        )}
        {selectedStage === 8 && (
          <Stage8QualityChecker onTriggerWipe={onTriggerHeatmapWipe} />
        )}
        {(selectedStage === 1 || selectedStage === 2 || selectedStage === 5) && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
                STAGE {selectedStage}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                {PIPELINE_STAGES[selectedStage - 1].name}
              </h3>
            </div>
            <p className="text-xs text-slate-600 mb-4 max-w-xl">
              {PIPELINE_STAGES[selectedStage - 1].shortDesc}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.entries(PIPELINE_STAGES[selectedStage - 1].metrics).map(([key, val]) => (
                <div key={key} className="bg-slate-50 border border-slate-200/80 p-2.5 rounded-lg">
                  <div className="text-[10px] uppercase font-mono text-slate-500 mb-0.5">{key}</div>
                  <div className="text-sm font-semibold text-slate-900 font-mono">{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

