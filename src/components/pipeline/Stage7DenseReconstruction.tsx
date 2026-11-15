import React, { useState } from 'react';
import { Layers, Play, Pause, ChevronRight, Sliders } from 'lucide-react';

interface Stage7DenseReconstructionProps {
  onStageChange?: (stage: 'sparse' | 'dense' | 'mesh' | 'textured') => void;
}

export const Stage7DenseReconstruction: React.FC<Stage7DenseReconstructionProps> = ({
  onStageChange,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(3); // 0: Sparse, 1: Dense, 2: Mesh, 3: Textured

  const steps = [
    {
      id: 'sparse',
      label: '1. Sparse Cloud',
      desc: '184k Triangulated tie points from SfM rays',
      points: '184,200 pts',
      iconColor: 'text-amber-600',
    },
    {
      id: 'dense',
      label: '2. Dense Cloud',
      desc: 'Multi-View Stereo depth patch densification',
      points: '6,842,000 pts',
      iconColor: 'text-sky-600',
    },
    {
      id: 'mesh',
      label: '3. Poisson Mesh',
      desc: 'Watertight triangulated surface manifold',
      points: '1,280,400 faces',
      iconColor: 'text-indigo-600',
    },
    {
      id: 'textured',
      label: '4. Textured Twin',
      desc: '8K Orthophoto projection & radiometric blend',
      points: '8192 x 8192 tex',
      iconColor: 'text-emerald-600',
    },
  ];

  const handleStepClick = (idx: number) => {
    setCurrentStep(idx);
    onStageChange?.(steps[idx].id as any);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              STAGE 7
            </span>
            <h3 className="text-sm font-semibold text-slate-800">
              Dense Multi-View Stereo & Surface Build-Up
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Scrub this timeline to progressively transition between representation layers.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1">
          <span>Active Layer: </span>
          <span className="font-semibold text-slate-900">{steps[currentStep].label}</span>
        </div>
      </div>

      {/* Scrub Timeline Bar */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={currentStep}
            onChange={(e) => handleStepClick(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
          />
        </div>

        {/* 4 Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {steps.map((st, i) => {
            const isSelected = currentStep === i;
            const isPassed = currentStep >= i;

            return (
              <div
                key={st.id}
                onClick={() => handleStepClick(i)}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'bg-sky-50/60 border-sky-400 ring-2 ring-sky-100 shadow-xs'
                    : isPassed
                    ? 'bg-white border-slate-200 hover:border-slate-300'
                    : 'bg-slate-50/50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-semibold ${isSelected ? 'text-sky-900' : 'text-slate-800'}`}>
                    {st.label}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{st.points}</span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

