import React, { useState, useEffect, useRef } from 'react';
import { Scene3DViewer } from '../3d/Scene3DViewer';
import { TelemetryDisplay } from '../drone/TelemetryDisplay';
import { FlightPlaybackBar } from '../drone/FlightPlaybackBar';
import { FLIGHT_WAYPOINTS } from '../../data/mockFlightData';
import { LayerVisibility } from '../../types';
import { MapPin, Navigation, Compass, Radio, Satellite, Layers } from 'lucide-react';

interface CameraPathScreenProps {
  reduceMotion: boolean;
}

export const CameraPathScreen: React.FC<CameraPathScreenProps> = ({ reduceMotion }) => {
  const [waypointIndex, setWaypointIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [viewMode, setViewMode] = useState<'split' | '3d' | '2d'>('split');

  const layers: LayerVisibility = {
    terrain: true,
    denseCloud: false,
    mesh: true,
    textured: true,
    flightPath: true,
    cameras: true,
    confidenceHeatmap: false,
    annotations: false,
  };

  // Playback timer loop
  useEffect(() => {
    let interval: any;
    if (isPlaying && !reduceMotion) {
      const stepMs = Math.round(1000 / (playbackSpeed * 4)); // smooth step rate
      interval = setInterval(() => {
        setWaypointIndex((prev) => {
          if (prev >= FLIGHT_WAYPOINTS.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, stepMs);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, reduceMotion]);

  const handlePlayPause = () => {
    if (waypointIndex >= FLIGHT_WAYPOINTS.length - 1) {
      setWaypointIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleScrub = (index: number) => {
    setWaypointIndex(index);
  };

  const handleRestart = () => {
    setWaypointIndex(0);
    setIsPlaying(false);
  };

  const currentWaypoint = FLIGHT_WAYPOINTS[waypointIndex] || FLIGHT_WAYPOINTS[0];

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-semibold">
              GEOREFERENCE SYNC
            </span>
            <h1 className="text-sm font-semibold text-slate-800">
              Camera Trajectory & RTK Flight Playback
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Synchronous replay of recorded GNSS waypoints, gimbal angles, video timecode, and camera frustum.
          </p>
        </div>

        {/* View toggles */}
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-medium text-slate-600">
          {(['split', '3d', '2d'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1 rounded-md uppercase text-[11px] font-semibold cursor-pointer transition-colors ${
                viewMode === mode
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Main Synchronized Playback Viewports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 3D Flight Viewport (Spans 8 or 12 cols depending on mode) */}
        <div
          className={`${
            viewMode === '2d'
              ? 'hidden'
              : viewMode === '3d'
              ? 'lg:col-span-12'
              : 'lg:col-span-8'
          } bg-white border border-slate-200 rounded-2xl overflow-hidden h-[420px] sm:h-[480px] relative`}
        >
          <Scene3DViewer
            layers={layers}
            showDrone={true}
            droneWaypointIndex={waypointIndex}
            showTrailUpToIndex={waypointIndex}
            interactiveControls={true}
          />

          {/* Floating Telemetry HUD */}
          <div className="absolute top-3 right-3 w-64 max-w-[calc(100%-1.5rem)] z-10">
            <TelemetryDisplay telemetry={currentWaypoint} compact={false} />
          </div>
        </div>

        {/* 2D Orthographic Trajectory Map (Spans 4 or 12 cols) */}
        <div
          className={`${
            viewMode === '3d'
              ? 'hidden'
              : viewMode === '2d'
              ? 'lg:col-span-12'
              : 'lg:col-span-4'
          } bg-white border border-slate-200 rounded-2xl overflow-hidden p-4 flex flex-col justify-between h-[420px] sm:h-[480px]`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              <MapPin className="w-4 h-4 text-sky-600" />
              <span>2D Topographic Flight Path</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">EPSG:32643 (UTM)</span>
          </div>

          {/* SVG 2D Trajectory Map */}
          <div className="relative flex-1 bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center p-3 select-none">
            {/* Background Grid Lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40" />

            <svg viewBox="-45 -35 90 70" className="w-full h-full relative z-10">
              {/* Ground Structures footprints */}
              <rect x="-17" y="0" width="14" height="16" fill="#334155" opacity="0.6" rx="1" />
              <text x="-10" y="8" fill="#94a3b8" fontSize="2.8" textAnchor="middle" fontFamily="monospace">
                Control Bldg
              </text>

              <rect x="-26" y="9" width="12" height="14" fill="#334155" opacity="0.6" rx="1" />
              <text x="-20" y="16" fill="#94a3b8" fontSize="2.5" textAnchor="middle" fontFamily="monospace">
                Switchyard
              </text>

              {/* Flood Wall */}
              <line x1="6.2" y1="-12" x2="6.2" y2="10" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="1 1" />

              {/* Complete Flight Path Trajectory */}
              <polyline
                points={FLIGHT_WAYPOINTS.map((wp) => `${wp.position[0]},${wp.position[2]}`).join(' ')}
                fill="none"
                stroke="#64748b"
                strokeWidth="0.8"
                strokeDasharray="2 2"
                opacity="0.5"
              />

              {/* Flown Path (Accent Blue) */}
              <polyline
                points={FLIGHT_WAYPOINTS.slice(0, waypointIndex + 1)
                  .map((wp) => `${wp.position[0]},${wp.position[2]}`)
                  .join(' ')}
                fill="none"
                stroke="#0284c7"
                strokeWidth="1.4"
              />

              {/* Drone Position Marker & Frustum Cone on 2D Map */}
              {currentWaypoint && (
                <g
                  transform={`translate(${currentWaypoint.position[0]}, ${currentWaypoint.position[2]}) rotate(${currentWaypoint.heading})`}
                  className="transition-transform duration-100"
                >
                  {/* Projected 2D Frustum triangle */}
                  <polygon
                    points="0,0 -8,-14 8,-14"
                    fill="#0284c7"
                    opacity="0.25"
                    stroke="#0284c7"
                    strokeWidth="0.5"
                  />

                  {/* Drone Quadcopter icon */}
                  <circle cx="0" cy="0" r="2.2" fill="#0284c7" stroke="#ffffff" strokeWidth="0.8" />
                  <line x1="-3" y1="-3" x2="3" y2="3" stroke="#ffffff" strokeWidth="0.6" />
                  <line x1="3" y1="-3" x2="-3" y2="3" stroke="#ffffff" strokeWidth="0.6" />
                </g>
              )}
            </svg>

            {/* Scale legend */}
            <div className="absolute bottom-2 left-2 text-[8px] font-mono text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded">
              10m Grid Scale
            </div>
          </div>

          {/* Quick coordinate readouts */}
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono tabular-nums text-slate-600">
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <span className="text-[10px] text-slate-400 block">Easting (X)</span>
              <span className="font-semibold text-slate-800">
                {(684200 + currentWaypoint.position[0]).toFixed(2)} m
              </span>
            </div>
            <div className="bg-slate-50 p-2 rounded border border-slate-100">
              <span className="text-[10px] text-slate-400 block">Northing (Y)</span>
              <span className="font-semibold text-slate-800">
                {(3189400 + currentWaypoint.position[2]).toFixed(2)} m
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Synchronized Playback Control Bar */}
      <FlightPlaybackBar
        currentIndex={waypointIndex}
        totalWaypoints={FLIGHT_WAYPOINTS.length}
        isPlaying={isPlaying}
        playbackSpeed={playbackSpeed}
        telemetry={currentWaypoint}
        onPlayPause={handlePlayPause}
        onScrub={handleScrub}
        onSpeedChange={setPlaybackSpeed}
        onRestart={handleRestart}
      />
    </div>
  );
};

