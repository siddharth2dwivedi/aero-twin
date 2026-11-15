import React from 'react';
import { TelemetryData } from '../../types';
import { Compass, Gauge, Radio, Satellite, Navigation, Crosshair } from 'lucide-react';

interface TelemetryDisplayProps {
  telemetry: TelemetryData;
  compact?: boolean;
  className?: string;
}

export const TelemetryDisplay: React.FC<TelemetryDisplayProps> = ({
  telemetry,
  compact = false,
  className = '',
}) => {
  return (
    <div
      className={`bg-white/95 backdrop-blur-none border border-slate-200 rounded-lg p-3 text-slate-800 shadow-sm ${className}`}
    >
      {/* Header with strict RECORDED FLIGHT badge */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <Crosshair className="w-4 h-4 text-sky-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Recorded flight
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-[11px] font-mono font-medium text-slate-600 tabular-nums">
            {telemetry.videoTimecode}
          </span>
        </div>
      </div>

      {compact ? (
        /* Compact Grid View for overlays */
        <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
          <div className="bg-slate-50 border border-slate-100 p-1.5 rounded">
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <Navigation className="w-3 h-3 text-sky-600 rotate-45" /> Alt
            </div>
            <div className="font-semibold text-slate-900">{telemetry.altitude.toFixed(1)} m</div>
          </div>
          <div className="bg-slate-50 border border-slate-100 p-1.5 rounded">
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <Gauge className="w-3 h-3 text-sky-600" /> Spd
            </div>
            <div className="font-semibold text-slate-900">{telemetry.groundSpeed.toFixed(1)} m/s</div>
          </div>
          <div className="bg-slate-50 border border-slate-100 p-1.5 rounded">
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <Radio className="w-3 h-3 text-sky-600" /> GNSS
            </div>
            <div className="font-semibold text-emerald-700 text-[11px] truncate">{telemetry.gpsFix}</div>
          </div>
        </div>
      ) : (
        /* Full Telemetry HUD */
        <div className="space-y-2.5 text-xs">
          {/* Top row: Altitude, Ground Speed, Heading */}
          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
            <div className="bg-slate-50 border border-slate-200/80 p-2 rounded">
              <div className="text-[10px] uppercase text-slate-500 flex items-center gap-1 mb-0.5">
                <Navigation className="w-3 h-3 text-sky-600 rotate-45" /> Altitude
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {telemetry.altitude.toFixed(2)} <span className="text-[11px] font-normal text-slate-500">m</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 p-2 rounded">
              <div className="text-[10px] uppercase text-slate-500 flex items-center gap-1 mb-0.5">
                <Gauge className="w-3 h-3 text-sky-600" /> Speed
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {telemetry.groundSpeed.toFixed(2)} <span className="text-[11px] font-normal text-slate-500">m/s</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 p-2 rounded">
              <div className="text-[10px] uppercase text-slate-500 flex items-center gap-1 mb-0.5">
                <Compass className="w-3 h-3 text-sky-600" /> Heading
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {telemetry.heading.toFixed(1)}<span className="text-[11px] font-normal text-slate-500">°</span>
              </div>
            </div>
          </div>

          {/* GNSS fix & Satellites count */}
          <div className="grid grid-cols-2 gap-2 font-mono tabular-nums">
            <div className="bg-slate-50 border border-slate-200/80 p-2 rounded flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase text-slate-500 flex items-center gap-1 mb-0.5">
                  <Radio className="w-3 h-3 text-sky-600" /> GNSS Fix
                </div>
                <div className="font-semibold text-emerald-700 text-xs">{telemetry.gpsFix}</div>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-sans font-medium">
                Fix ±1.4cm
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 p-2 rounded flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase text-slate-500 flex items-center gap-1 mb-0.5">
                  <Satellite className="w-3 h-3 text-sky-600" /> Satellites
                </div>
                <div className="text-sm font-semibold text-slate-900">{telemetry.satellites} sats</div>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 bg-sky-100 text-sky-800 rounded font-sans font-medium">
                L1/L2 RTK
              </span>
            </div>
          </div>

          {/* IMU Orientation: Roll / Pitch / Yaw */}
          <div className="bg-slate-50 border border-slate-200/80 p-2 rounded font-mono tabular-nums">
            <div className="text-[10px] uppercase text-slate-500 mb-1.5 flex items-center justify-between">
              <span>IMU 6-DOF Orientation</span>
              <span className="text-[10px] text-slate-400">Kalman Filtered</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="border-r border-slate-200 pr-1">
                <span className="text-[10px] text-slate-500 block">Roll</span>
                <span className="font-semibold text-slate-800">
                  {telemetry.roll > 0 ? `+${telemetry.roll.toFixed(1)}` : telemetry.roll.toFixed(1)}°
                </span>
              </div>
              <div className="border-r border-slate-200 pr-1">
                <span className="text-[10px] text-slate-500 block">Pitch</span>
                <span className="font-semibold text-slate-800">
                  {telemetry.pitch > 0 ? `+${telemetry.pitch.toFixed(1)}` : telemetry.pitch.toFixed(1)}°
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Yaw</span>
                <span className="font-semibold text-slate-800">{telemetry.yaw.toFixed(1)}°</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

