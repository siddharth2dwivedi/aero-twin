import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Header } from './components/common/Header';
import { SkeletonLoader } from './components/common/SkeletonLoader';

// Lazy-load 3D views for high performance code splitting
const OverviewScreen = lazy(() =>
  import('./components/screens/OverviewScreen').then((m) => ({ default: m.OverviewScreen }))
);
const CameraPathScreen = lazy(() =>
  import('./components/screens/CameraPathScreen').then((m) => ({ default: m.CameraPathScreen }))
);
const KeyframesScreen = lazy(() =>
  import('./components/screens/KeyframesScreen').then((m) => ({ default: m.KeyframesScreen }))
);
const ViewerScreen = lazy(() =>
  import('./components/screens/ViewerScreen').then((m) => ({ default: m.ViewerScreen }))
);
const PipelineScreen = lazy(() =>
  import('./components/screens/PipelineScreen').then((m) => ({ default: m.PipelineScreen }))
);
const UploadScreen = lazy(() =>
  import('./components/screens/UploadScreen').then((m) => ({ default: m.UploadScreen }))
);
const SettingsScreen = lazy(() =>
  import('./components/screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);

export function App() {
  const [currentScreen, setCurrentScreen] = useState<string>('overview');
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Apply .reduced-motion class to body when reduceMotion is active
  useEffect(() => {
    if (reduceMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [reduceMotion]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Application Header */}
      <Header
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        reduceMotion={reduceMotion}
        onToggleReduceMotion={setReduceMotion}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 transition-motion-base">
        <Suspense
          fallback={
            <div className="space-y-4 max-w-4xl mx-auto">
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-3 text-xs font-mono text-slate-600 shadow-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
                <span>Loading 6.8M points · Initializing WebGL viewport...</span>
              </div>
              <SkeletonLoader rows={4} />
            </div>
          }
        >
          {currentScreen === 'overview' && (
            <OverviewScreen
              onNavigateToScreen={setCurrentScreen}
              reduceMotion={reduceMotion}
            />
          )}

          {currentScreen === 'camera-path' && (
            <CameraPathScreen reduceMotion={reduceMotion} />
          )}

          {currentScreen === 'keyframes' && (
            <KeyframesScreen reduceMotion={reduceMotion} />
          )}

          {currentScreen === 'viewer' && (
            <ViewerScreen reduceMotion={reduceMotion} />
          )}

          {currentScreen === 'pipeline' && (
            <PipelineScreen
              reduceMotion={reduceMotion}
              onNavigateToViewer={() => setCurrentScreen('viewer')}
            />
          )}

          {currentScreen === 'upload' && (
            <UploadScreen
              onReconstructionReady={() => setCurrentScreen('pipeline')}
            />
          )}

          {currentScreen === 'settings' && (
            <SettingsScreen
              reduceMotion={reduceMotion}
              onToggleReduceMotion={setReduceMotion}
            />
          )}
        </Suspense>
      </main>

      {/* Footer Status Bar */}
      <footer className="border-t border-slate-200 bg-white py-3 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 font-mono">
          <div className="flex items-center gap-3">
            <span>AeroTwin AI Photogrammetry Engine v2.4</span>
            <span className="text-slate-300">|</span>
            <span className="text-emerald-700 font-semibold">Ready · 60 FPS Target</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Dataset: Substation-A4 (48s Single-Pass)</span>
            <span>CRS: EPSG:32643 (UTM-43N)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
