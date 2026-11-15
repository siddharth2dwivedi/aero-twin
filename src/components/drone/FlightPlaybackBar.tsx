import React from 'react';
import { Play, Pause, RotateCcw, FastForward } from 'lucide-react';
import { TelemetryData } from '../../types';

interface FlightPlaybackBarProps {
  currentIndex: number;
  totalWaypoints: number;
  isPlaying: boolean;
  playbackSpeed: number; // 0.5, 1, 2
  telemetry: TelemetryData;
  onPlayPause: () => void;
  onScrub: (index: number) => void;
  onSpeedChange: (speed: number) => void;
  onRestart: () => void;
  className?: string;
}

export const FlightPlaybackBar: React.FC<FlightPlaybackBarProps> = ({
  currentIndex,
  totalWaypoints,
  isPlaying,
  playbackSpeed,
  telemetry,
  onPlayPause,
  onScrub,
  onSpeedChange,
  onRestart,
  className = '',
}) => {
  const progressPercent = ((currentIndex / Math.max(1, totalWaypoints - 1)) * 100).toFixed(1);

  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex flex-col md:flex-row items-center gap-4 ${className}`}
    >
      {/* Control buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onRestart}
          title="Restart flight replay"
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={onPlayPause}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
            isPlaying
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-sky-600 hover:bg-sky-700 text-white'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Replay</span>
            </>
          )}
        </button>

        {/* Speed selectors: 0.5x, 1x, 2x */}
        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-medium text-slate-600">
          {[0.5, 1, 2].map((spd) => (
            <button
              key={spd}
              onClick={() => onSpeedChange(spd)}
              className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                playbackSpeed === spd
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Scrub Slider Bar with live synchronization */}
      <div className="flex-1 w-full flex items-center gap-3">
        <span className="text-xs font-mono tabular-nums text-slate-500 w-16 text-right">
          {telemetry.videoTimecode}
        </span>

        <div className="relative flex-1 flex items-center">
          <input
            type="range"
            min={0}
            max={totalWaypoints - 1}
            value={currentIndex}
            onChange={(e) => onScrub(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600 focus:outline-none"
          />
          {/* Subtle marker ticks */}
          <div className="absolute inset-0 pointer-events-none flex justify-between px-1">
            <span className="w-0.5 h-1.5 bg-slate-300 mt-0.5" />
            <span className="w-0.5 h-1.5 bg-slate-300 mt-0.5" />
            <span className="w-0.5 h-1.5 bg-slate-300 mt-0.5" />
            <span className="w-0.5 h-1.5 bg-slate-300 mt-0.5" />
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500">
          <span>{progressPercent}%</span>
          <span className="text-[11px] text-slate-400">
            ({currentIndex + 1}/{totalWaypoints})
          </span>
        </div>
      </div>

      {/* Live Video Frame Thumbnail & Sync Status */}
      <div className="hidden lg:flex items-center gap-2.5 border-l border-slate-200 pl-3">
        <div className="relative w-16 h-10 rounded border border-slate-300 bg-slate-800 overflow-hidden flex items-center justify-center">
          {/* Simulated synchronized video frame canvas with telemetry overlay */}
          <div
            className="w-full h-full opacity-80"
            style={{
              background: `linear-gradient(${telemetry.heading}deg, #334155 0%, #0f172a 100%)`,
            }}
          />
          <div className="absolute inset-0 flex flex-col justify-between p-1 pointer-events-none">
            <div className="flex justify-between items-center text-[7px] font-mono text-emerald-400">
              <span>REC</span>
              <span>4K</span>
            </div>
            <div className="text-[8px] font-mono text-slate-200 font-semibold text-center truncate">
              FRM #{((currentIndex * 30) + 12).toString().padStart(4, '0')}
            </div>
          </div>
        </div>
        <div className="text-left">
          <div className="text-[11px] font-semibold text-slate-800">Synchronized Frame</div>
          <div className="text-[10px] text-slate-500 font-mono">
            Δt: 0.00s (GPS locked)
          </div>
        </div>
      </div>
    </div>
  );
};

