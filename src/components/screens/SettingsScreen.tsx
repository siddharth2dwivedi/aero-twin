import React from 'react';
import { Sliders, Activity, ShieldCheck, Globe, Zap, Clock } from 'lucide-react';

interface SettingsScreenProps {
  reduceMotion: boolean;
  onToggleReduceMotion: (val: boolean) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  reduceMotion,
  onToggleReduceMotion,
}) => {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Header */}
      <div>
        <h1 className="text-lg font-bold text-slate-900">Application Settings & Motion System</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure photogrammetric coordinate systems, rendering performance, and animation accessibility.
        </p>
      </div>

      {/* Global Reduce Motion Switch */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-600" />
              <h3 className="text-sm font-semibold text-slate-800">Global "Reduce Motion" Mode</h3>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
              When enabled, replaces autonomous drone hero flight passes, sweep animations, and camera fly-to transitions with instant state updates. Rotors remain static during idle, and all playback scrubbers operate manually without autoplay.
            </p>
          </div>

          {/* Toggle Switch */}
          <button
            role="switch"
            aria-checked={reduceMotion}
            onClick={() => onToggleReduceMotion(!reduceMotion)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
              reduceMotion ? 'bg-sky-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                reduceMotion ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="text-[11px] font-mono text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between">
          <span>Status: {reduceMotion ? 'REDUCED MOTION ACTIVE' : 'STANDARD FLUID MOTION (60 FPS)'}</span>
          <span className="text-emerald-700 font-semibold">WCAG 2.2 AAA Compliant</span>
        </div>
      </div>

      {/* Motion Design System Tokens Reference */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <Clock className="w-4 h-4 text-sky-600" />
          <h3 className="text-sm font-semibold text-slate-800">
            AeroTwin Motion Tokens & Engineering Rules
          </h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Every motion in AeroTwin communicates a state change or photogrammetric step. UI transitions animate strictly GPU-accelerated <code className="text-sky-700 bg-slate-100 px-1 py-0.5 rounded">transform</code> and <code className="text-sky-700 bg-slate-100 px-1 py-0.5 rounded">opacity</code> with zero elastic/spring overshoot.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase">
                <th className="py-2 pr-3">Token</th>
                <th className="py-2 pr-3">Value</th>
                <th className="py-2 pr-3">Easing</th>
                <th className="py-2">Application</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2 font-semibold text-sky-700">duration-fast</td>
                <td className="py-2">120 ms</td>
                <td className="py-2 text-slate-500">ease-out</td>
                <td className="py-2 font-sans text-slate-600">Micro-toggles, hover badges, button states</td>
              </tr>
              <tr>
                <td className="py-2 font-semibold text-sky-700">duration-base</td>
                <td className="py-2">200 ms</td>
                <td className="py-2 text-slate-500">ease-out</td>
                <td className="py-2 font-sans text-slate-600">Card selection lift, modal reveals, tab shifts</td>
              </tr>
              <tr>
                <td className="py-2 font-semibold text-sky-700">duration-slow</td>
                <td className="py-2">400 ms</td>
                <td className="py-2 text-slate-500">ease-out</td>
                <td className="py-2 font-sans text-slate-600">Pipeline stage scanner, layer explosions</td>
              </tr>
              <tr>
                <td className="py-2 font-semibold text-sky-700">duration-scene</td>
                <td className="py-2">600–800 ms</td>
                <td className="py-2 text-slate-500">ease-in-out</td>
                <td className="py-2 font-sans text-slate-600">3D camera fly-to defect transitions, heatmap wipe</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3D Performance Diagnostics */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <Zap className="w-4 h-4 text-sky-600" />
          <h3 className="text-sm font-semibold text-slate-800">
            3D Graphics & Framerate Throttling
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="text-[10px] text-slate-400 block mb-0.5">Device Pixel Ratio</span>
            <span className="text-base font-bold text-slate-900">Capped at 2.0</span>
            <span className="text-[10px] text-slate-500 block mt-1">Prevents 4K GPU overheat</span>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="text-[10px] text-slate-400 block mb-0.5">Off-Screen Throttling</span>
            <span className="text-base font-bold text-emerald-700">Auto-Paused</span>
            <span className="text-[10px] text-slate-500 block mt-1">Stops R3F on hidden tab</span>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="text-[10px] text-slate-400 block mb-0.5">Delta-Time Movement</span>
            <span className="text-base font-bold text-slate-900">60 Hz / 120 Hz Sync</span>
            <span className="text-[10px] text-slate-500 block mt-1">Exact speed match</span>
          </div>
        </div>
      </div>

      {/* Geodesy & Coordinate Systems */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <Globe className="w-4 h-4 text-sky-600" />
          <h3 className="text-sm font-semibold text-slate-800">
            Spatial Reference System & Datums
          </h3>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100 font-mono">
            <span className="text-slate-600">Projected Coordinate System:</span>
            <span className="font-semibold text-slate-900">WGS 84 / UTM Zone 43N (EPSG:32643)</span>
          </div>

          <div className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100 font-mono">
            <span className="text-slate-600">Vertical Geoid Model:</span>
            <span className="font-semibold text-slate-900">EGM96 Orthometric Height</span>
          </div>

          <div className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100 font-mono">
            <span className="text-slate-600">RTK Base Station Coordinate:</span>
            <span className="font-semibold text-slate-900">28°36'14.28"N, 77°12'42.11"E</span>
          </div>
        </div>
      </div>
    </div>
  );
};

