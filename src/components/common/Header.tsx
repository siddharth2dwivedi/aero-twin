import React from 'react';
import {
  Compass,
  Box,
  Layers,
  Camera,
  Upload,
  Settings,
  Activity,
  CheckCircle2,
  Sliders,
} from 'lucide-react';

interface HeaderProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  reduceMotion: boolean;
  onToggleReduceMotion: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  onNavigate,
  reduceMotion,
  onToggleReduceMotion,
}) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: Compass },
    { id: 'camera-path', label: 'Camera Path', icon: Compass },
    { id: 'keyframes', label: 'Keyframes', icon: Camera },
    { id: 'viewer', label: '3D Viewer', icon: Box },
    { id: 'pipeline', label: 'Pipeline', icon: Layers },
    { id: 'upload', label: 'Upload', icon: Upload },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        {/* Brand Logo & Product Name */}
        <div className="flex items-center gap-3">
          <div
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-2 cursor-pointer select-none"
          >
            {/* Clean original drone icon mark */}
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-xs">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <circle cx="12" cy="12" r="3" />
                <path d="M4 4l5 5M20 4l-5 5M4 20l5-5M20 20l-5-5" />
                <circle cx="4" cy="4" r="2" />
                <circle cx="20" cy="4" r="2" />
                <circle cx="4" cy="20" r="2" />
                <circle cx="20" cy="20" r="2" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 tracking-tight text-sm">AeroTwin</span>
                <span className="text-[10px] font-mono bg-sky-100 text-sky-800 font-semibold px-1.5 py-0.2 rounded">
                  AI
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block -mt-0.5">Photogrammetric Twin</span>
            </div>
          </div>

          {/* Dataset Status Pill */}
          <div className="hidden md:flex items-center gap-1.5 ml-4 pl-4 border-l border-slate-200 text-xs font-mono text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-slate-800">Substation-A4</span>
            <span className="text-slate-400">·</span>
            <span>RTK-Fixed</span>
          </div>
        </div>

        {/* Center / Right Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors duration-150 shrink-0 ${
                  isActive
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Reduce Motion Quick Action Switch */}
        <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-slate-200">
          <button
            onClick={() => onToggleReduceMotion(!reduceMotion)}
            title="Toggle Reduce Motion (disables autoplay flights & sweeps)"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer transition-colors ${
              reduceMotion
                ? 'bg-amber-50 border-amber-300 text-amber-800 font-semibold'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-3 h-3 text-slate-500" />
            <span>{reduceMotion ? 'Reduced Motion: ON' : 'Reduce Motion'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

