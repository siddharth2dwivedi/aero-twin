import React, { useState } from 'react';
import { MOCK_KEYFRAMES, FLIGHT_WAYPOINTS } from '../../data/mockFlightData';
import { KeyframeData, LayerVisibility } from '../../types';
import { Scene3DViewer } from '../3d/Scene3DViewer';
import { CheckCircle2, XCircle, Camera, Crosshair, Sparkles, Filter } from 'lucide-react';

interface KeyframesScreenProps {
  reduceMotion: boolean;
}

export const KeyframesScreen: React.FC<KeyframesScreenProps> = ({ reduceMotion }) => {
  const [selectedKeyframe, setSelectedKeyframe] = useState<KeyframeData>(MOCK_KEYFRAMES[1]); // default selected
  const [hoveredKeyframe, setHoveredKeyframe] = useState<KeyframeData | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'selected' | 'rejected'>('all');

  const activeKeyframe = hoveredKeyframe || selectedKeyframe;

  // Find closest waypoint index to map to drone position
  const activeWaypointIndex = Math.min(
    FLIGHT_WAYPOINTS.length - 1,
    Math.max(0, Math.round((activeKeyframe.frameIndex / 340) * (FLIGHT_WAYPOINTS.length - 1)))
  );

  const miniMapLayers: LayerVisibility = {
    terrain: true,
    denseCloud: false,
    mesh: true,
    textured: false,
    flightPath: true,
    cameras: true,
    confidenceHeatmap: false,
    annotations: false,
  };

  const filteredKeyframes = MOCK_KEYFRAMES.filter((kf) => {
    if (filterMode === 'selected') return kf.status === 'selected';
    if (filterMode === 'rejected') return kf.status === 'rejected';
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              KEYFRAME POSE ANALYSIS
            </span>
            <h1 className="text-sm font-semibold text-slate-800">
              Extracted Keyframe Inspection & Pose Jump
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Hover any keyframe to jump the drone to its exact 3D position and inspect its optical frustum.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-medium text-slate-600">
          {(['all', 'selected', 'rejected'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              className={`px-3 py-1 rounded-md capitalize cursor-pointer transition-colors ${
                filterMode === mode ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'hover:text-slate-900'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Main Dual Grid: Keyframe List + Mini 3D Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Keyframe Cards Grid (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredKeyframes.map((kf) => {
              const isSelected = kf.status === 'selected';
              const isCurrent = activeKeyframe.id === kf.id;

              return (
                <div
                  key={kf.id}
                  onMouseEnter={() => setHoveredKeyframe(kf)}
                  onMouseLeave={() => setHoveredKeyframe(null)}
                  onClick={() => setSelectedKeyframe(kf)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all duration-150 ${
                    isCurrent
                      ? 'border-sky-500 ring-2 ring-sky-200 bg-sky-50/40 shadow-xs -translate-y-0.5'
                      : isSelected
                      ? 'border-slate-200 bg-white hover:border-slate-300'
                      : 'border-slate-200 bg-slate-50/60 opacity-60'
                  }`}
                >
                  {/* Thumbnail / Camera Icon preview */}
                  <div className="relative w-full h-24 rounded-lg bg-slate-800 overflow-hidden mb-2.5 flex items-center justify-center">
                    <div
                      className="absolute inset-0 opacity-60"
                      style={{
                        background: `linear-gradient(${kf.pose.rotation[1]}deg, #1e293b 0%, #0f172a 100%)`,
                      }}
                    />
                    <div className="z-10 flex flex-col items-center gap-1">
                      <Camera className="w-5 h-5 text-slate-300" />
                      <span className="text-[10px] font-mono text-slate-200 font-semibold">
                        {kf.id}
                      </span>
                    </div>

                    {/* Status badge in top-right */}
                    <div className="absolute top-1.5 right-1.5">
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                    </div>

                    <div className="absolute bottom-1.5 left-2 text-[8px] font-mono text-slate-300">
                      t = {kf.timestamp.toFixed(1)}s
                    </div>
                  </div>

                  {/* Keyframe description & metadata */}
                  <div className="text-xs font-semibold text-slate-800 line-clamp-1 mb-1">
                    {kf.description}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono text-slate-600 mb-2">
                    <div className="bg-slate-100/70 p-1 rounded">
                      <span className="text-[9px] text-slate-400 block">Sharpness</span>
                      <span className={kf.sharpness > 350 ? 'text-emerald-700 font-bold' : 'text-rose-600'}>
                        {kf.sharpness}
                      </span>
                    </div>
                    <div className="bg-slate-100/70 p-1 rounded">
                      <span className="text-[9px] text-slate-400 block">Overlap</span>
                      <span className="font-semibold text-slate-800">{kf.overlapPercent}%</span>
                    </div>
                  </div>

                  {/* Rejection Chip vs Inliers Chip */}
                  {!isSelected && kf.rejectionReason && (
                    <div className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200/60 rounded px-2 py-0.5 font-medium line-clamp-1">
                      {kf.rejectionReason}
                    </div>
                  )}

                  {isSelected && (
                    <div className="text-[10px] bg-sky-50 text-sky-800 border border-sky-200/60 rounded px-2 py-0.5 font-medium flex items-center justify-between">
                      <span>Inlier Match</span>
                      <span className="font-mono">{kf.matchedFeaturesCount} pts</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Mini 3D Map Viewport (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="p-3 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Crosshair className="w-4 h-4 text-sky-600" />
                <span>Mini 3D Pose Map</span>
              </div>
              <span className="text-[11px] font-mono text-sky-700 font-semibold">
                Pose: {activeKeyframe.id}
              </span>
            </div>

            {/* Mini 3D Canvas showing drone jumped to pose */}
            <div className="relative w-full h-[320px]">
              <Scene3DViewer
                layers={miniMapLayers}
                showDrone={true}
                droneWaypointIndex={activeWaypointIndex}
                showTrailUpToIndex={activeWaypointIndex}
                interactiveControls={true}
              />

              {/* Jump banner */}
              <div className="absolute top-2 left-2 bg-white/90 border border-slate-200 rounded px-2 py-0.5 text-[10px] font-mono text-slate-600 shadow-xs pointer-events-none">
                Drone locked to {activeKeyframe.id}
              </div>
            </div>

            {/* 6-DOF Pose Inspector Readout Card */}
            <div className="p-3 bg-slate-50 border-t border-slate-200/80 space-y-2 text-xs">
              <div className="font-semibold text-slate-800 flex items-center justify-between">
                <span>Extrinsic & Intrinsic Calibration</span>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                  COLMAP Triangulated
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-slate-700">
                <div className="bg-white p-1.5 rounded border border-slate-200">
                  <span className="text-[9px] text-slate-400 block">Pos X</span>
                  <span className="font-semibold">{activeKeyframe.pose.position[0].toFixed(1)}m</span>
                </div>
                <div className="bg-white p-1.5 rounded border border-slate-200">
                  <span className="text-[9px] text-slate-400 block">Pos Y (Alt)</span>
                  <span className="font-semibold">{activeKeyframe.pose.position[1].toFixed(1)}m</span>
                </div>
                <div className="bg-white p-1.5 rounded border border-slate-200">
                  <span className="text-[9px] text-slate-400 block">Pos Z</span>
                  <span className="font-semibold">{activeKeyframe.pose.position[2].toFixed(1)}m</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-slate-700">
                <div className="bg-white p-1.5 rounded border border-slate-200">
                  <span className="text-[9px] text-slate-400 block">Pitch</span>
                  <span className="font-semibold">{activeKeyframe.pose.rotation[0]}°</span>
                </div>
                <div className="bg-white p-1.5 rounded border border-slate-200">
                  <span className="text-[9px] text-slate-400 block">Yaw</span>
                  <span className="font-semibold">{activeKeyframe.pose.rotation[1]}°</span>
                </div>
                <div className="bg-white p-1.5 rounded border border-slate-200">
                  <span className="text-[9px] text-slate-400 block">Focal Lens</span>
                  <span className="font-semibold">{activeKeyframe.pose.focalLengthMm}mm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

