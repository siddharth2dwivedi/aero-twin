import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { AI_INSPECTION_FLAGS, MOCK_KEYFRAMES, FLIGHT_WAYPOINTS } from '../../data/mockFlightData';
import { LayerVisibility, KeyframeData, AIAnnotation } from '../../types';

interface SiteModel3DProps {
  layers: LayerVisibility;
  explodeFactor?: number; // 0 to 1
  confidenceHeatmapOpacity?: number; // 0 to 1
  heatmapWipeProgress?: number; // 0 to 1 (left to right wipe)
  onSelectCamera?: (keyframe: KeyframeData) => void;
  onSelectFlag?: (flag: AIAnnotation) => void;
  currentDroneIndex?: number;
  showTrailUpToIndex?: number; // for progressive trail drawing
  lowConfidencePulsed?: boolean;
}

export const SiteModel3D: React.FC<SiteModel3DProps> = ({
  layers,
  explodeFactor = 0,
  confidenceHeatmapOpacity = 0,
  heatmapWipeProgress = 1,
  onSelectCamera,
  onSelectFlag,
  currentDroneIndex = 0,
  showTrailUpToIndex,
  lowConfidencePulsed = true,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  // Height separation per exploded layer:
  // Layer 1: Terrain: 0
  // Layer 2: Point cloud: explodeFactor * 4
  // Layer 3: Mesh / Textured: explodeFactor * 8
  // Layer 4: Flight path / cameras: explodeFactor * 12
  const terrainY = 0;
  const cloudY = explodeFactor * 4.5;
  const meshY = explodeFactor * 8.5;
  const flightPathY = explodeFactor * 12.5;

  // Generate 45,000 realistic 3D photogrammetric points for the site
  const { pointPositions, pointColors, pointHeatmapColors } = useMemo(() => {
    const count = 42000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const heat = new Float32Array(count * 3);

    let idx = 0;

    // Helper to add a cluster of points with color
    const addCluster = (
      n: number,
      centerX: number,
      centerY: number,
      centerZ: number,
      spreadX: number,
      spreadY: number,
      spreadZ: number,
      baseColor: [number, number, number],
      confidence: number
    ) => {
      for (let i = 0; i < n && idx < count; i++) {
        const x = centerX + (Math.random() - 0.5) * spreadX;
        const y = centerY + Math.random() * spreadY;
        const z = centerZ + (Math.random() - 0.5) * spreadZ;

        pos[idx * 3] = x;
        pos[idx * 3 + 1] = y;
        pos[idx * 3 + 2] = z;

        // Natural color jitter for photogrammetric depth appearance
        const jitter = (Math.random() - 0.5) * 0.08;
        col[idx * 3] = Math.min(1, Math.max(0, baseColor[0] + jitter));
        col[idx * 3 + 1] = Math.min(1, Math.max(0, baseColor[1] + jitter));
        col[idx * 3 + 2] = Math.min(1, Math.max(0, baseColor[2] + jitter));

        // Heatmap color: Green (0.95) -> Yellow (0.75) -> Red (0.3)
        if (confidence > 0.85) {
          heat[idx * 3] = 0.1;
          heat[idx * 3 + 1] = 0.75;
          heat[idx * 3 + 2] = 0.35;
        } else if (confidence > 0.6) {
          heat[idx * 3] = 0.95;
          heat[idx * 3 + 1] = 0.75;
          heat[idx * 3 + 2] = 0.1;
        } else {
          heat[idx * 3] = 0.9;
          heat[idx * 3 + 1] = 0.2;
          heat[idx * 3 + 2] = 0.2;
        }

        idx++;
      }
    };

    // 1. Terrain ground plane & grass/earth (16,000 pts)
    addCluster(16000, 0, 0, 0, 80, 0.4, 70, [0.45, 0.52, 0.42], 0.94);

    // 2. Asphalt access road & concrete yard (6,000 pts)
    addCluster(6000, 4, 0.05, 0, 16, 0.1, 60, [0.28, 0.30, 0.34], 0.96);

    // 3. Central Substation Control Building (7,500 pts)
    addCluster(7500, -10, 0, 8, 14, 5.2, 16, [0.78, 0.80, 0.82], 0.95);
    // Roof HVAC & vents
    addCluster(1500, -10, 5.2, 8, 8, 0.8, 10, [0.55, 0.58, 0.62], 0.88);

    // 4. Transformer switchyard bay & gantries (5,000 pts)
    addCluster(5000, -20, 0, 16, 12, 3.8, 14, [0.65, 0.68, 0.72], 0.92);

    // 5. Eastern flood containment wall (with shear crack) (3,500 pts)
    addCluster(3500, 6.2, 0, -2, 2.5, 2.8, 22, [0.72, 0.71, 0.69], 0.91);

    // 6. Drainage channel & scour undercut (2,500 pts)
    addCluster(2500, 16, -0.6, -8, 8, 1.2, 18, [0.42, 0.40, 0.36], 0.82);

    // 7. Water basin & specular reflection zone (low confidence) (2,000 pts)
    addCluster(2000, 24, -0.8, -16, 14, 0.2, 14, [0.25, 0.38, 0.48], 0.32);

    return {
      pointPositions: pos,
      pointColors: col,
      pointHeatmapColors: heat,
    };
  }, []);

  // Prepare full flight path line geometry and progressive trail line
  const { pathLineGeo, trailLineGeo } = useMemo(() => {
    const fullPoints = FLIGHT_WAYPOINTS.map((wp) => new THREE.Vector3(...wp.position));
    const fullGeo = new THREE.BufferGeometry().setFromPoints(fullPoints);

    const trailCount = showTrailUpToIndex !== undefined ? Math.min(FLIGHT_WAYPOINTS.length, showTrailUpToIndex + 1) : FLIGHT_WAYPOINTS.length;
    const trailPoints = FLIGHT_WAYPOINTS.slice(0, Math.max(2, trailCount)).map((wp) => new THREE.Vector3(...wp.position));
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPoints);

    return { pathLineGeo: fullGeo, trailLineGeo: trailGeo };
  }, [showTrailUpToIndex]);

  // Point cloud blend transition between realistic photogrammetry and confidence heatmap
  useFrame(() => {
    if (pointsRef.current) {
      const geo = pointsRef.current.geometry;
      const colorAttr = geo.getAttribute('color') as THREE.BufferAttribute;
      if (colorAttr) {
        const colors = colorAttr.array as Float32Array;
        const total = pointPositions.length / 3;

        // Wipe threshold based on X position (-40 to +40 mapped to 0..1)
        for (let i = 0; i < total; i++) {
          const x = pointPositions[i * 3];
          const normalizedX = (x + 40) / 80; // 0 to 1
          
          let blend = confidenceHeatmapOpacity;
          // Apply wipe transition if heatmapWipeProgress < 1
          if (normalizedX > heatmapWipeProgress) {
            blend = 0;
          }

          if (blend <= 0.01) {
            colors[i * 3] = pointColors[i * 3];
            colors[i * 3 + 1] = pointColors[i * 3 + 1];
            colors[i * 3 + 2] = pointColors[i * 3 + 2];
          } else {
            colors[i * 3] = THREE.MathUtils.lerp(pointColors[i * 3], pointHeatmapColors[i * 3], blend);
            colors[i * 3 + 1] = THREE.MathUtils.lerp(pointColors[i * 3 + 1], pointHeatmapColors[i * 3 + 1], blend);
            colors[i * 3 + 2] = THREE.MathUtils.lerp(pointColors[i * 3 + 2], pointHeatmapColors[i * 3 + 2], blend);
          }
        }
        colorAttr.needsUpdate = true;
      }
    }

    // Low confidence single pulse highlight
    if (pulseRef.current && !lowConfidencePulsed) {
      const t = Date.now() * 0.005;
      const s = 1 + Math.sin(t) * 0.15;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group>
      {/* 1. TERRAIN / GROUND BASE LAYER */}
      {layers.terrain && (
        <group position={[0, terrainY, 0]}>
          {/* Main Topographic Base Plane */}
          <mesh receiveShadow position={[0, -0.05, 0]}>
            <boxGeometry args={[90, 0.1, 80]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.9} metalness={0.05} />
          </mesh>

          {/* Access Road Strip */}
          <mesh receiveShadow position={[4, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[7, 68]} />
            <meshStandardMaterial
              color="#cbd5e1"
              roughness={0.7}
              metalness={0.1}
            />
          </mesh>

          {/* Road White Lane Markings */}
          <mesh position={[4, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.3, 64]} />
            <meshBasicMaterial color="#ffffff" opacity={0.8} transparent />
          </mesh>

          {/* Water Retention Embankment Basin */}
          <mesh position={[24, -0.02, -16]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[16, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.5} opacity={0.85} transparent />
          </mesh>
        </group>
      )}

      {/* 2. DENSE POINT CLOUD LAYER */}
      {layers.denseCloud && (
        <group position={[0, cloudY, 0]}>
          <points ref={pointsRef}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[pointPositions, 3]}
              />
              <bufferAttribute
                attach="attributes-color"
                args={[new Float32Array(pointColors), 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.16}
              sizeAttenuation={true}
              vertexColors={true}
              transparent={true}
              opacity={0.92}
            />
          </points>
        </group>
      )}

      {/* 3. SOLID MESH & TEXTURED STRUCTURES LAYER */}
      {(layers.mesh || layers.textured) && (
        <group position={[0, meshY, 0]}>
          {/* Central Control Building */}
          <group position={[-10, 2.6, 8]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[14, 5.2, 16]} />
              <meshStandardMaterial
                color={layers.textured ? '#e2e8f0' : '#f8fafc'}
                wireframe={layers.mesh && !layers.textured}
                roughness={0.4}
                metalness={0.1}
              />
            </mesh>
            {/* Parapet Roof Border */}
            <mesh position={[0, 2.7, 0]} castShadow>
              <boxGeometry args={[14.2, 0.3, 16.2]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.6} />
            </mesh>
            {/* HVAC Roof Units */}
            <mesh position={[-2, 3.1, 1]} castShadow>
              <boxGeometry args={[3, 0.8, 4]} />
              <meshStandardMaterial color="#64748b" roughness={0.5} />
            </mesh>
          </group>

          {/* Switchyard Transformer Gantries */}
          <group position={[-20, 1.8, 16]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[12, 3.6, 14]} />
              <meshStandardMaterial
                color="#cbd5e1"
                wireframe={layers.mesh && !layers.textured}
                roughness={0.5}
              />
            </mesh>
            {/* Cylindrical Insulator Bushings */}
            {[-3, 0, 3].map((offX, i) => (
              <mesh key={i} position={[offX, 2.4, 0]} castShadow>
                <cylinderGeometry args={[0.3, 0.4, 1.6, 12]} />
                <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.3} />
              </mesh>
            ))}
          </group>

          {/* Reinforced Concrete Flood Containment Wall (Eastern Section) */}
          <group position={[6.2, 1.4, -2]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.4, 2.8, 22]} />
              <meshStandardMaterial
                color={layers.textured ? '#cbd5e1' : '#e2e8f0'}
                roughness={0.6}
                metalness={0.1}
              />
            </mesh>
            {/* Visible Shear Crack Detail on Wall */}
            <mesh position={[-0.72, 0.6, 0.2]}>
              <planeGeometry args={[0.08, 2.2]} />
              <meshBasicMaterial color="#ef4444" opacity={0.8} transparent />
            </mesh>
          </group>

          {/* Storage Depot Warehouse */}
          <mesh castShadow receiveShadow position={[24, 2.2, 14]}>
            <boxGeometry args={[14, 4.4, 12]} />
            <meshStandardMaterial
              color="#e2e8f0"
              wireframe={layers.mesh && !layers.textured}
              roughness={0.4}
            />
          </mesh>
        </group>
      )}

      {/* 4. FLIGHT PATH, CAMERAS & REPLAY TRAIL LAYER */}
      {layers.flightPath && (
        <group position={[0, flightPathY, 0]}>
          {/* Complete captured flight path (faint reference) */}
          <lineSegments geometry={pathLineGeo}>
            <lineBasicMaterial color="#94a3b8" opacity={0.35} transparent />
          </lineSegments>

          {/* Active progressive flight trail in accent color */}
          <lineSegments geometry={trailLineGeo}>
            <lineBasicMaterial color="#0284c7" linewidth={2.5} opacity={0.9} transparent />
          </lineSegments>

          {/* Keyframe Camera Markers along the trajectory */}
          {layers.cameras &&
            MOCK_KEYFRAMES.map((kf) => {
              const isSelected = kf.status === 'selected';
              const isHoveredOrActive = kf.frameIndex === currentDroneIndex;

              return (
                <group
                  key={kf.id}
                  position={[kf.pose.position[0], kf.pose.position[1], kf.pose.position[2]]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCamera?.(kf);
                  }}
                >
                  {/* Camera marker pin/pyramid */}
                  <mesh rotation={[Math.PI / 4, 0, 0]}>
                    <coneGeometry args={[0.35, 0.7, 4]} />
                    <meshStandardMaterial
                      color={isSelected ? '#0284c7' : '#94a3b8'}
                      roughness={0.3}
                      opacity={isSelected ? 0.95 : 0.45}
                      transparent
                    />
                  </mesh>

                  {/* Highlight ring if selected */}
                  {isSelected && (
                    <mesh position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                      <ringGeometry args={[0.45, 0.55, 16]} />
                      <meshBasicMaterial color="#0284c7" opacity={0.8} transparent />
                    </mesh>
                  )}
                </group>
              );
            })}
        </group>
      )}

      {/* 5. AI INSPECTION DEFECT FLAGS / HOTSPOTS */}
      {layers.annotations &&
        AI_INSPECTION_FLAGS.map((flag) => {
          const isHigh = flag.severity === 'high';
          const pinColor = isHigh ? '#ef4444' : flag.severity === 'medium' ? '#f59e0b' : '#0284c7';

          return (
            <group
              key={flag.id}
              position={[flag.position[0], flag.position[1] + meshY, flag.position[2]]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectFlag?.(flag);
              }}
            >
              {/* Vertical pin needle */}
              <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
                <meshStandardMaterial color={pinColor} roughness={0.3} />
              </mesh>

              {/* Pin Head Badge */}
              <mesh position={[0, 1.7, 0]} castShadow>
                <sphereGeometry args={[0.35, 16, 16]} />
                <meshStandardMaterial color={pinColor} roughness={0.2} metalness={0.2} />
              </mesh>

              {/* Pulse ring on high severity or low confidence zone */}
              <mesh
                ref={flag.id === 'FLAG-04' ? pulseRef : undefined}
                position={[0, 0.05, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[0.6, 0.8, 24]} />
                <meshBasicMaterial color={pinColor} opacity={0.5} transparent />
              </mesh>
            </group>
          );
        })}
    </group>
  );
};
