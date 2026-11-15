import React, { useState } from 'react';
import { DroneIllustration } from '../drone/DroneIllustration';
import { Upload, CheckCircle2, FileVideo, Radio, Cpu, ArrowRight } from 'lucide-react';

interface UploadScreenProps {
  onReconstructionReady: () => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({ onReconstructionReady }) => {
  const [uploadState, setUploadState] = useState<'idle' | 'receiving' | 'ready'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStepText, setCurrentStepText] = useState('Awaiting drone telemetry & video inputs');

  const handleSimulateUpload = () => {
    setUploadState('receiving');
    setUploadProgress(0);
    setCurrentStepText('Decoding 4K AVC/H.264 video stream...');

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        const next = prev + 12;
        if (next >= 40 && next < 75) {
          setCurrentStepText('Parsing RTK GNSS L1/L2 log (10Hz NMEA)...');
        } else if (next >= 75 && next < 100) {
          setCurrentStepText('Calibrating 6-DOF IMU Kalman filter...');
        } else if (next >= 100) {
          clearInterval(interval);
          setUploadState('ready');
          setCurrentStepText('Dataset verified · 1,440 frames & RTK fix confirmed');
          return 100;
        }
        return next;
      });
    }, 200);
  };

  const handleReset = () => {
    setUploadState('idle');
    setUploadProgress(0);
    setCurrentStepText('Awaiting drone telemetry & video inputs');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="text-center space-y-1.5">
        <h1 className="text-xl font-bold text-slate-900">
          Single-Pass Drone Video Ingestion
        </h1>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Upload a continuous video flight along with GPS/RTK and IMU telemetry to reconstruct an accurate georeferenced 3D twin.
        </p>
      </div>

      {/* Main Upload Dropzone with Reactive Drone Illustration */}
      <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 sm:p-10 text-center shadow-xs transition-all duration-200 hover:border-sky-400">
        {/* Subtle line-style drone illustration reacting to state */}
        <div className="flex justify-center mb-5">
          <DroneIllustration
            state={uploadState}
            size={140}
            showScanningBeam={true}
          />
        </div>

        {uploadState === 'idle' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Drag and drop your drone video & sensor logs
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Supports 4K MP4 / MOV videos alongside RTK POS / CSV telemetry
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleSimulateUpload}
                className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-xs flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Drone Files</span>
              </button>

              <button
                onClick={handleSimulateUpload}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                Load Sample Flight (Substation A4)
              </button>
            </div>
          </div>
        )}

        {uploadState === 'receiving' && (
          <div className="space-y-3 max-w-md mx-auto">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-600 font-medium">{currentStepText}</span>
              <span className="font-semibold text-sky-700 tabular-nums">{uploadProgress}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 rounded-full transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400">
              Validating timestamps and synchronizing video frames with IMU clocks...
            </p>
          </div>
        )}

        {uploadState === 'ready' && (
          <div className="space-y-4 max-w-md mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Dataset Ready for Reconstruction</span>
            </div>

            <div className="text-xs text-slate-600">
              All 1,440 video frames, RTK-Fixed GNSS trajectory, and IMU pose stream successfully validated.
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={onReconstructionReady}
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-xs flex items-center gap-2"
              >
                <span>Launch Reconstruction Pipeline</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleReset}
                className="px-3.5 py-2.5 text-slate-500 hover:text-slate-800 text-xs font-medium cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Input Specifications Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-800 mb-1.5">
            <FileVideo className="w-4 h-4 text-sky-600" />
            <span>1. Continuous Video</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            4K / 1080p drone footage with ≥60% frontal and side visual overlap.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-800 mb-1.5">
            <Radio className="w-4 h-4 text-sky-600" />
            <span>2. GNSS Georeference</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            RTK-Fixed, PPK, or 3D GPS logs with WGS84 or UTM coordinates.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-800 mb-1.5">
            <Cpu className="w-4 h-4 text-sky-600" />
            <span>3. 6-DOF IMU Stream</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Angular velocities and accelerometer measurements for motion blur rejection.
          </p>
        </div>
      </div>
    </div>
  );
};

