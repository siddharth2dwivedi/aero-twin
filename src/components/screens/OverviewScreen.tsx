import React, { useState, useEffect, useRef } from 'react';
import { Scene3DViewer } from '../3d/Scene3DViewer';
import { TelemetryDisplay } from '../drone/TelemetryDisplay';
import { FLIGHT_WAYPOINTS, PIPELINE_STAGES, AI_INSPECTION_FLAGS } from '../../data/mockFlightData';
import { LayerVisibility, MotionMode } from '../../types';
import { Play, RotateCcw, Box, Layers, ShieldCheck, Compass, ArrowRight, Video } from 'lucide-react';

interface OverviewScreenProps {
  onNavigateToScreen: (screen: string) => void;
  reduceMotion: boolean;
}

export const OverviewScreen: React.FC<OverviewScreenProps> = ({
  onNavigateToScreen,
  reduceMotion,
}) => {
  const [droneIndex, setDroneIndex] = useState(0);
  const [isFlyingOnce, setIsFlyingOnce] = useState(!reduceMotion);
  const [hasCompletedFlight, setHasCompletedFlight] = useState(reduceMotion);
  const flightStartTimeRef = useRef<number | null>(null);

  const [layers, setLayers] = useState<LayerVisibility>({
    terrain: true,
    denseCloud: true,
    mesh: false,
    textured: true,
    flightPath: true,
    cameras: false,
    confidenceHeatmap: false,
    annotations: true,
  });

  // Overview hero flight: flies captured path once over ~7.5 seconds, then settles into slow idle hover
  useEffect(() => {
    if (reduceMotion) {
      setDroneIndex(FLIGHT_WAYPOINTS.length - 1);
      setIsFlyingOnce(false);
      setHasCompletedFlight(true);
      return;
    }

    if (!isFlyingOnce) return;

    let animId: number;
    const duration = 7500; // 7.5 seconds (within 6-8s spec)

    const step = (timestamp: number) => {
      if (!flightStartTimeRef.current) flightStartTimeRef.current = timestamp;
      const elapsed = timestamp - flightStartTimeRef.current;
      const progress = Math.min(1, elapsed / duration);

      const targetIdx = Math.floor(progress * (FLIGHT_WAYPOINTS.length - 1));
      setDroneIndex(targetIdx);

      if (progress < 1) {
        animId = requestAnimationFrame(step);
      } else {
        setIsFlyingOnce(false);
        setHasCompletedFlight(true);
        flightStartTimeRef.current = null;
      }
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isFlyingOnce, reduceMotion]);

  const handleReplay = () => {
    flightStartTimeRef.current = null;
    setDroneIndex(0);
    setIsFlyingOnce(true);
    setHasCompletedFlight(false);
  };

  const currentTelemetry = FLIGHT_WAYPOINTS[droneIndex] || FLIGHT_WAYPOINTS[0];

  return (
    <div className="space-y-6">
      {/* Hero 3D Site Preview & Recorded Flight */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {/* Top Header of Hero */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
                DATASET: SUBSTATION-A4
              </span>
              <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                RTK FIXED · 2.4cm RMSE
              </span>
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              Substation & River Embankment 3D Digital Twin
            </h1>
            <p className="text-xs text-slate-500">
              Reconstructed from 48-second single-pass 4K video flight · GNSS + IMU sensor fusion
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReplay}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg cursor-pointer transition-colors shadow-xs"
              title="Replay the 7-second recorded flight pass"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isFlyingOnce ? 'animate-spin' : ''}`} />
              <span>{isFlyingOnce ? 'Flying Path...' : 'Replay Flight Path'}</span>
            </button>

            <button
              onClick={() => onNavigateToScreen('viewer')}
              className="flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors shadow-xs"
            >
              <Box className="w-4 h-4" />
              <span>Open 3D Viewer</span>
            </button>
          </div>
        </div>

        {/* 3D Viewport with Telemetry Overlay */}
        <div className="relative w-full h-[440px] sm:h-[500px]">
          <Scene3DViewer
            layers={layers}
            showDrone={true}
            droneWaypointIndex={droneIndex}
            showTrailUpToIndex={droneIndex}
            interactiveControls={true}
          />

          {/* Synchronized Telemetry Readout (Side HUD) */}
          <div className="absolute top-4 right-4 w-72 max-w-[calc(100%-2rem)] z-10 pointer-events-auto">
            <TelemetryDisplay telemetry={currentTelemetry} />
          </div>

          {/* Bottom Overlay Status Indicator */}
          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-xs border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 shadow-xs pointer-events-none">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isFlyingOnce ? 'bg-sky-500 animate-ping' : 'bg-emerald-500'
              }`}
            />
            <span className="font-mono tabular-nums">
              {isFlyingOnce
                ? `Flying Path (${Math.round((droneIndex / (FLIGHT_WAYPOINTS.length - 1)) * 100)}%)`
                : 'Settled in Idle Hover'}
            </span>
          </div>
        </div>
      </div>

      {/* KPI Metric Cards (Clean flat engineering cards, NO tilt/parallax gimmicks) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-mono uppercase">Dense Points</span>
            <Layers className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 tabular-nums">6,842,000</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            0.16m spatial resolution
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-mono uppercase">Selected Keyframes</span>
            <Video className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 tabular-nums">342 / 1,440</div>
          <div className="text-[11px] text-slate-500 mt-1">76.2% redundant filtered</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-mono uppercase">Georef Precision</span>
            <ShieldCheck className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 tabular-nums">± 2.4 cm</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">L1/L2 RTK PPK Fixed</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-mono uppercase">Reprojection Error</span>
            <Compass className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl font-bold font-mono text-slate-900 tabular-nums">0.62 px</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            Bundle adjusted (from 1.84px)
          </div>
        </div>
      </div>

      {/* Quick Access Sections: Camera Path & AI Inspection Defect Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Flight Path Summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-800">
              Camera Trajectory & Georeferencing
            </h3>
            <button
              onClick={() => onNavigateToScreen('camera-path')}
              className="text-xs font-medium text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Inspect Flight Path</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-500 mb-3">
            Drone covered 420m continuous loop over 48 seconds at ~4.2 m/s average speed and 26m altitude.
          </p>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums text-slate-700">
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <span className="text-[10px] text-slate-400 block">Flight Time</span>
              <span className="font-semibold">00:00:48.0</span>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <span className="text-[10px] text-slate-400 block">Path Length</span>
              <span className="font-semibold">418.5 m</span>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <span className="text-[10px] text-slate-400 block">Mean Pitch</span>
              <span className="font-semibold">-45.2°</span>
            </div>
          </div>
        </div>

        {/* AI Inspection Flags */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-800">
              Automated AI Inspection Defects
            </h3>
            <button
              onClick={() => onNavigateToScreen('viewer')}
              className="text-xs font-medium text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
            >
              <span>View in 3D</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {AI_INSPECTION_FLAGS.slice(0, 2).map((flag) => (
              <div
                key={flag.id}
                className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-800">{flag.title}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">{flag.description}</div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-medium shrink-0">
                  {flag.severity.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

