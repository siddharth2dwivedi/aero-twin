import React, { useState } from 'react';
import { Scene3DViewer } from '../3d/Scene3DViewer';
import { AI_INSPECTION_FLAGS, MOCK_KEYFRAMES, FLIGHT_WAYPOINTS } from '../../data/mockFlightData';
import { LayerVisibility, KeyframeData, AIAnnotation } from '../../types';
import {
  Layers,
  Eye,
  Sliders,
  AlertTriangle,
  Compass,
  Box,
  Maximize2,
  X,
  Camera,
  Info,
  Sparkles,
} from 'lucide-react';

interface ViewerScreenProps {
  reduceMotion: boolean;
}

export const ViewerScreen: React.FC<ViewerScreenProps> = ({ reduceMotion }) => {
  const [layers, setLayers] = useState<LayerVisibility>({
    terrain: true,
    denseCloud: true,
    mesh: false,
    textured: true,
    flightPath: true,
    cameras: true,
    confidenceHeatmap: false,
    annotations: true,
  });

  const [explodeFactor, setExplodeFactor] = useState(0); // 0 to 1
  const [confidenceOpacity, setConfidenceOpacity] = useState(0); // 0 to 1
  const [selectedAnnotation, setSelectedAnnotation] = useState<AIAnnotation | null>(null);
  const [selectedCamera, setSelectedCamera] = useState<KeyframeData | null>(null);
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);

  const handleToggleLayer = (key: keyof LayerVisibility) => {
    setLayers((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Sync confidence opacity if toggled
      if (key === 'confidenceHeatmap') {
        setConfidenceOpacity(next.confidenceHeatmap ? 0.95 : 0);
      }
      return next;
    });
  };

  const handleFlyToFlag = (flag: AIAnnotation) => {
    setSelectedAnnotation(flag);
    setSelectedCamera(null);
  };

  const handleSelectCamera = (kf: KeyframeData) => {
    setSelectedCamera(kf);
    setSelectedAnnotation(null);
  };

  return (
    <div className="space-y-4">
      {/* Top Controls Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              3D METRIC VIEWER
            </span>
            <h1 className="text-sm font-semibold text-slate-800">
              Interactive 3D Digital Twin & Layer Separation
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Damped orbit inspection, distance-attenuated point cloud, and vertical layer explosion.
          </p>
        </div>

        {/* Layer Explosive Control & Confidence Slider */}
        <div className="flex items-center gap-6">
          {/* Explode Layers Slider */}
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <Sliders className="w-4 h-4 text-sky-600" />
            <div className="text-xs">
              <div className="flex justify-between items-center gap-3">
                <span className="text-slate-600 font-medium text-[11px]">Explode Layers</span>
                <span className="font-mono tabular-nums text-slate-900 font-semibold text-[11px]">
                  {(explodeFactor * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={explodeFactor}
                onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
                className="w-28 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
              />
            </div>
          </div>

          {/* Smooth Confidence Overlay Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const nextVal = confidenceOpacity > 0 ? 0 : 0.95;
                setConfidenceOpacity(nextVal);
                setLayers((prev) => ({ ...prev, confidenceHeatmap: nextVal > 0 }));
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors border ${
                confidenceOpacity > 0
                  ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Confidence Heatmap</span>
            </button>
          </div>

          {/* Gaussian Splatting Planned Disabled Toggle */}
          <div
            className="relative"
            onMouseEnter={() => setHoveredTooltip('gaussian')}
            onMouseLeave={() => setHoveredTooltip(null)}
          >
            <button
              disabled
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-75"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-400" />
              <span>Gaussian Splatting</span>
              <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-slate-200 text-slate-600">
                Planned
              </span>
            </button>

            {/* Strict Tooltip */}
            {hoveredTooltip === 'gaussian' && (
              <div className="absolute right-0 top-full mt-2 w-64 p-2 bg-slate-900 text-slate-200 text-[11px] rounded-lg shadow-lg z-50 pointer-events-none leading-relaxed border border-slate-700">
                Gaussian Splatting (3DGS) pipeline integration is planned for Q2. Real 3DGS rasterization is disabled in this build to avoid faked renders.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main 3D Viewport with Left Layer Drawer & Right Inspection Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Side: Layer Visibility Toggles (3 cols) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 border-b border-slate-100 pb-2">
              <Layers className="w-4 h-4 text-sky-600" />
              <span>Layer Visibility</span>
            </div>

            <div className="space-y-1.5 text-xs">
              {[
                { key: 'terrain', label: 'Terrain & Ground Base' },
                { key: 'denseCloud', label: 'Dense Point Cloud (6.8M)' },
                { key: 'textured', label: 'Textured Surface Mesh' },
                { key: 'mesh', label: 'Wireframe Geometry' },
                { key: 'flightPath', label: 'Recorded Flight Path' },
                { key: 'cameras', label: 'Camera Poses & Frustums' },
                { key: 'annotations', label: 'AI Inspection Flags' },
              ].map(({ key, label }) => {
                const isVisible = layers[key as keyof LayerVisibility];
                return (
                  <label
                    key={key}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 cursor-pointer select-none transition-colors border border-transparent hover:border-slate-100"
                  >
                    <span className="text-slate-700 font-medium text-[11px]">{label}</span>
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={() => handleToggleLayer(key as keyof LayerVisibility)}
                      className="w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500 cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* AI Inspection Defects Quick List for Fly-To transitions */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>AI Flagged Hotspots</span>
              </div>
              <span className="text-[10px] text-slate-400">Click to Fly-To</span>
            </div>

            <div className="space-y-2">
              {AI_INSPECTION_FLAGS.map((flag) => {
                const isSelected = selectedAnnotation?.id === flag.id;
                const isHigh = flag.severity === 'high';

                return (
                  <div
                    key={flag.id}
                    onClick={() => handleFlyToFlag(flag)}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'bg-sky-50/80 border-sky-400 ring-2 ring-sky-200 shadow-xs'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="text-xs font-semibold text-slate-800 line-clamp-1">
                        {flag.title}
                      </span>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold shrink-0 ${
                          isHigh ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {flag.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 line-clamp-1">{flag.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center: Full Interactive 3D Viewer (9 cols) */}
        <div className="lg:col-span-9 bg-white border border-slate-200 rounded-2xl overflow-hidden h-[540px] sm:h-[620px] relative shadow-xs">
          <Scene3DViewer
            layers={layers}
            showDrone={layers.flightPath}
            droneWaypointIndex={32}
            explodeFactor={explodeFactor}
            confidenceHeatmapOpacity={confidenceOpacity}
            flyToAnnotation={selectedAnnotation}
            onSelectCameraMarker={handleSelectCamera}
            onSelectFlag={handleFlyToFlag}
            interactiveControls={true}
          />

          {/* Camera Pose Inspection Modal Overlay (when clicking camera marker) */}
          {selectedCamera && (
            <div className="absolute top-4 right-4 w-72 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl p-3.5 shadow-lg z-20 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <Camera className="w-4 h-4 text-sky-600" />
                  <span>Keyframe {selectedCamera.id} Pose</span>
                </div>
                <button
                  onClick={() => setSelectedCamera(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-full h-24 rounded-lg bg-slate-800 overflow-hidden mb-2.5 flex items-center justify-center">
                <div
                  className="absolute inset-0 opacity-60"
                  style={{
                    background: `linear-gradient(${selectedCamera.pose.rotation[1]}deg, #1e293b 0%, #0f172a 100%)`,
                  }}
                />
                <span className="z-10 font-mono text-slate-300 font-semibold text-xs">
                  {selectedCamera.description}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] text-slate-700 mb-2">
                <div className="bg-slate-50 p-1.5 rounded border border-slate-100">
                  <span className="text-[9px] text-slate-400 block">Position (X,Y,Z)</span>
                  <span>{selectedCamera.pose.position.map((v) => v.toFixed(1)).join(', ')}</span>
                </div>
                <div className="bg-slate-50 p-1.5 rounded border border-slate-100">
                  <span className="text-[9px] text-slate-400 block">Orientation (P,Y,R)</span>
                  <span>{selectedCamera.pose.rotation.map((v) => `${v}°`).join(', ')}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
                <span>Sharpness: {selectedCamera.sharpness}</span>
                <span className="text-emerald-700 font-semibold">
                  {selectedCamera.matchedFeaturesCount} inliers
                </span>
              </div>
            </div>
          )}

          {/* AI Annotation Fly-to Detail Drawer */}
          {selectedAnnotation && (
            <div className="absolute top-4 right-4 w-80 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl p-4 shadow-lg z-20 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span className="line-clamp-1">{selectedAnnotation.title}</span>
                </div>
                <button
                  onClick={() => setSelectedAnnotation(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                {selectedAnnotation.description}
              </p>

              {selectedAnnotation.measurements && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-[11px] text-slate-700 mb-3">
                  <div className="text-[9px] uppercase text-slate-400 font-sans font-semibold mb-0.5">
                    Metric Photogrammetric Extents
                  </div>
                  <div>{selectedAnnotation.measurements}</div>
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Confidence: {(selectedAnnotation.confidence * 100).toFixed(0)}%</span>
                <span className="text-sky-700 font-semibold">RTK Calibrated</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

