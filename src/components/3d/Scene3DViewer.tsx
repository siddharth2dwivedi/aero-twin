import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ProceduralDrone } from './ProceduralDrone';
import { SiteModel3D } from './SiteModel3D';
import { OrientationCube } from './OrientationCube';
import { LayerVisibility, KeyframeData, AIAnnotation, TelemetryData } from '../../types';
import { FLIGHT_WAYPOINTS } from '../../data/mockFlightData';
import { Layers, Eye, Compass, Info, Sliders, Play, Pause, RotateCcw } from 'lucide-react';

interface Scene3DViewerProps {
  layers: LayerVisibility;
  onToggleLayer?: (layerKey: keyof LayerVisibility) => void;
  showDrone?: boolean;
  droneWaypointIndex?: number;
  explodeFactor?: number; // 0 to 1
  confidenceHeatmapOpacity?: number; // 0 to 1
  heatmapWipeProgress?: number; // 0 to 1
  flyToAnnotation?: AIAnnotation | null;
  onSelectCameraMarker?: (keyframe: KeyframeData) => void;
  onSelectFlag?: (flag: AIAnnotation) => void;
  className?: string;
  showTrailUpToIndex?: number;
  interactiveControls?: boolean;
}

// Camera flight animation controller with smooth 600-800ms ease-in-out transition
const CameraFlyController: React.FC<{
  flyTo: AIAnnotation | null;
  controlsRef: React.RefObject<any>;
}> = ({ flyTo, controlsRef }) => {
  const { camera } = useThree();
  const animatingRef = useRef(false);
  const startTimeRef = useRef(0);
  const startPosRef = useRef(new THREE.Vector3());
  const startTargetRef = useRef(new THREE.Vector3());
  const endPosRef = useRef(new THREE.Vector3());
  const endTargetRef = useRef(new THREE.Vector3());

  useEffect(() => {
    if (flyTo) {
      animatingRef.current = true;
      startTimeRef.current = performance.now();
      startPosRef.current.copy(camera.position);

      if (controlsRef.current) {
        startTargetRef.current.copy(controlsRef.current.target);
      }

      // Desired camera position: offset up and back from the target defect
      endTargetRef.current.set(flyTo.position[0], flyTo.position[1], flyTo.position[2]);
      endPosRef.current.set(
        flyTo.position[0] + 6,
        flyTo.position[1] + 5,
        flyTo.position[2] + 8
      );
    }
  }, [flyTo, camera, controlsRef]);

  useFrame(() => {
    if (!animatingRef.current) return;

    const elapsed = performance.now() - startTimeRef.current;
    const duration = 750; // duration-scene: ~750ms token
    const progress = Math.min(1, elapsed / duration);

    // Ease-in-out cubic easing
    const ease =
      progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    camera.position.lerpVectors(startPosRef.current, endPosRef.current, ease);

    if (controlsRef.current) {
      controlsRef.current.target.lerpVectors(startTargetRef.current, endTargetRef.current, ease);
      controlsRef.current.update();
    }

    if (progress >= 1) {
      animatingRef.current = false;
    }
  });

  return null;
};

// Orientation sync helper
const MainCameraSync: React.FC<{ onCameraUpdate: (cam: THREE.Camera) => void }> = ({ onCameraUpdate }) => {
  const { camera } = useThree();
  useFrame(() => {
    onCameraUpdate(camera);
  });
  return null;
};

export const Scene3DViewer: React.FC<Scene3DViewerProps> = ({
  layers,
  onToggleLayer,
  showDrone = true,
  droneWaypointIndex = 0,
  explodeFactor = 0,
  confidenceHeatmapOpacity = 0,
  heatmapWipeProgress = 1,
  flyToAnnotation = null,
  onSelectCameraMarker,
  onSelectFlag,
  className = '',
  showTrailUpToIndex,
  interactiveControls = true,
}) => {
  const controlsRef = useRef<any>(null);
  const [mainCamera, setMainCamera] = useState<THREE.Camera | null>(null);
  const [isCanvasVisible, setIsCanvasVisible] = useState(true);

  // Safely clamp waypoint index
  const safeIndex = Math.min(FLIGHT_WAYPOINTS.length - 1, Math.max(0, droneWaypointIndex));
  const currentWaypoint = FLIGHT_WAYPOINTS[safeIndex];

  // Pause rendering when document/tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsCanvasVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  return (
    <div className={`relative w-full h-full bg-slate-50 overflow-hidden select-none ${className}`}>
      {/* 3D Canvas Viewport */}
      {isCanvasVisible && (
        <Canvas
          shadows
          dpr={[1, 2]} // Cap pixel ratio at 2 for steady 60 fps
          camera={{ position: [25, 24, 38], fov: 48, near: 0.5, far: 350 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          onCreated={({ scene, gl }) => {
            scene.background = new THREE.Color('#F3F5F8');
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
          }}
        >
          {/* Subtle atmospheric fade at distance */}
          <fog attach="fog" args={['#F3F5F8', 50, 180]} />

          {/* Calibrated engineering lighting (Soft hemisphere + directional) */}
          <hemisphereLight args={['#ffffff', '#e2e8f0', 0.85]} position={[0, 50, 0]} />
          <directionalLight
            position={[35, 60, 25]}
            intensity={1.15}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />
          <ambientLight intensity={0.35} />

          {/* Light grey ground grid for measurement and spatial reference */}
          <gridHelper args={[140, 70, '#cbd5e1', '#e2e8f0']} position={[0, 0.01, 0]} />

          {/* Scene Model: Terrain, Points, Mesh, Flight Path, Cameras */}
          <Suspense fallback={null}>
            <SiteModel3D
              layers={layers}
              explodeFactor={explodeFactor}
              confidenceHeatmapOpacity={confidenceHeatmapOpacity}
              heatmapWipeProgress={heatmapWipeProgress}
              onSelectCamera={onSelectCameraMarker}
              onSelectFlag={onSelectFlag}
              currentDroneIndex={safeIndex}
              showTrailUpToIndex={showTrailUpToIndex}
            />

            {/* Procedural Drone dynamically placed along flight path */}
            {showDrone && currentWaypoint && (
              <ProceduralDrone
                position={[
                  currentWaypoint.position[0],
                  currentWaypoint.position[1] + explodeFactor * 12.5,
                  currentWaypoint.position[2],
                ]}
                rotation={[0, (currentWaypoint.heading * Math.PI) / 180, 0]}
                rollAngle={currentWaypoint.roll}
                pitchAngle={currentWaypoint.pitch}
                yawAngle={currentWaypoint.yaw}
                isSpinning={true}
                showFrustum={true}
                frustumLength={14}
                scale={1.2}
              />
            )}
          </Suspense>

          {/* Camera smooth orbit controls with inertia/damping */}
          {interactiveControls && (
            <OrbitControls
              ref={controlsRef}
              enableDamping={true}
              dampingFactor={0.06}
              maxPolarAngle={Math.PI / 2.05} // prevent going underground
              minDistance={6}
              maxDistance={150}
              target={[0, 2, 0]}
            />
          )}

          {/* Fly-to Camera Smooth Animation Controller */}
          <CameraFlyController flyTo={flyToAnnotation} controlsRef={controlsRef} />

          {/* Sync main camera for corner Orientation Cube */}
          <MainCameraSync onCameraUpdate={setMainCamera} />
        </Canvas>
      )}

      {/* Small 3D Orientation Gizmo Cube in Bottom-Right Corner */}
      <div className="absolute bottom-3 right-3 w-20 h-20 pointer-events-none rounded-lg bg-white/70 border border-slate-200/80 shadow-xs flex items-center justify-center overflow-hidden">
        <Canvas camera={{ position: [0, 0, 3], fov: 45 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[2, 4, 3]} intensity={1} />
          {mainCamera && <OrientationCube mainCamera={mainCamera} />}
        </Canvas>
        <span className="absolute bottom-1 right-1.5 text-[9px] font-mono font-bold text-sky-700">
          N ▲
        </span>
      </div>

      {/* Specific Photogrammetry Loading Badge */}
      <div className="absolute top-3 left-3 flex items-center gap-2 bg-white/90 border border-slate-200/80 rounded-md px-2.5 py-1 text-[11px] font-mono text-slate-600 shadow-xs pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Loaded 6.8M points · RTK-Georeferenced</span>
      </div>
    </div>
  );
};

