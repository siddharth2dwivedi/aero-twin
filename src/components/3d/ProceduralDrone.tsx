import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface ProceduralDroneProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  isSpinning?: boolean;
  showFrustum?: boolean;
  frustumLength?: number;
  frustumFov?: number; // degrees
  scale?: number;
  accentColor?: string;
  bodyColor?: string;
  rollAngle?: number;
  pitchAngle?: number;
  yawAngle?: number;
  hoverBob?: boolean;
}

export const ProceduralDrone: React.FC<ProceduralDroneProps> = ({
  position = [0, 8, 0],
  rotation = [0, 0, 0],
  isSpinning = true,
  showFrustum = true,
  frustumLength = 12,
  frustumFov = 65,
  scale = 1,
  accentColor = '#0284c7',
  bodyColor = '#f1f5f9',
  rollAngle = 0,
  pitchAngle = 0,
  yawAngle = 0,
  hoverBob = true,
}) => {
  const droneGroupRef = useRef<THREE.Group>(null);
  const rotorRefs = [
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
    useRef<THREE.Group>(null),
  ];
  const shadowMeshRef = useRef<THREE.Mesh>(null);
  const frustumRef = useRef<THREE.Group>(null);

  // Arm geometry layout (45, 135, 225, 315 deg)
  const armRadius = 0.95;
  const armAngleDeg = 45;
  const armPositions = useMemo(() => {
    const angles = [
      (armAngleDeg * Math.PI) / 180,
      ((180 - armAngleDeg) * Math.PI) / 180,
      ((180 + armAngleDeg) * Math.PI) / 180,
      ((360 - armAngleDeg) * Math.PI) / 180,
    ];
    return angles.map((ang) => ({
      x: Math.cos(ang) * armRadius,
      z: Math.sin(ang) * armRadius,
      angle: ang,
    }));
  }, []);

  // Procedural soft radial gradient shadow texture
  const shadowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
      gradient.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
      gradient.addColorStop(0.3, 'rgba(30, 41, 59, 0.25)');
      gradient.addColorStop(0.7, 'rgba(51, 65, 85, 0.08)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }, []);

  // Translucent camera frustum pyramid geometry
  const { frustumGeo, frustumWireGeo } = useMemo(() => {
    const halfFov = ((frustumFov / 2) * Math.PI) / 180;
    const aspect = 16 / 9;
    const depth = frustumLength;
    const halfH = depth * Math.tan(halfFov);
    const halfW = halfH * aspect;

    // Apex at (0, 0, 0), projected base at -Z (or -Y when pointing down)
    // Points: 0: Apex, 1: Top-Left, 2: Top-Right, 3: Bottom-Right, 4: Bottom-Left
    // Looking down -Z:
    const v0 = new THREE.Vector3(0, 0, 0);
    const v1 = new THREE.Vector3(-halfW, halfH, -depth);
    const v2 = new THREE.Vector3(halfW, halfH, -depth);
    const v3 = new THREE.Vector3(halfW, -halfH, -depth);
    const v4 = new THREE.Vector3(-halfW, -halfH, -depth);

    const positions: number[] = [
      // Top face
      v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z,
      // Right face
      v0.x, v0.y, v0.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z,
      // Bottom face
      v0.x, v0.y, v0.z, v3.x, v3.y, v3.z, v4.x, v4.y, v4.z,
      // Left face
      v0.x, v0.y, v0.z, v4.x, v4.y, v4.z, v1.x, v1.y, v1.z,
      // Base (2 triangles)
      v1.x, v1.y, v1.z, v4.x, v4.y, v4.z, v3.x, v3.y, v3.z,
      v1.x, v1.y, v1.z, v3.x, v3.y, v3.z, v2.x, v2.y, v2.z,
    ];

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();

    // Wireframe edges
    const wirePoints = [
      v0, v1, v0, v2, v0, v3, v0, v4,
      v1, v2, v2, v3, v3, v4, v4, v1
    ];
    const wireGeo = new THREE.BufferGeometry().setFromPoints(wirePoints);

    return { frustumGeo: geo, frustumWireGeo: wireGeo };
  }, [frustumLength, frustumFov]);

  // Delta-time based animation loop via R3F useFrame
  useFrame((state, delta) => {
    // 1. Rotor spin (CW and CCW alternating)
    if (isSpinning) {
      const rotorSpeed = 45 * delta; // rad/s delta-time scaled
      rotorRefs.forEach((ref, idx) => {
        if (ref.current) {
          const dir = idx % 2 === 0 ? 1 : -1;
          ref.current.rotation.y += rotorSpeed * dir;
        }
      });
    }

    // 2. Drone body gentle bobbing & physics tilt
    if (droneGroupRef.current) {
      const time = state.clock.getElapsedTime();
      const bobY = hoverBob ? Math.sin(time * 2.8) * 0.08 : 0;
      const bobPitch = hoverBob ? Math.sin(time * 2.1) * 0.015 : 0;
      const bobRoll = hoverBob ? Math.cos(time * 2.4) * 0.015 : 0;

      droneGroupRef.current.position.y = position[1] + bobY;

      // Banking and pitch smoothly combined with telemetry angles
      const targetRoll = (rollAngle * Math.PI) / 180 + bobRoll;
      const targetPitch = (pitchAngle * Math.PI) / 180 + bobPitch;
      const targetYaw = (yawAngle * Math.PI) / 180 + rotation[1];

      droneGroupRef.current.rotation.z = THREE.MathUtils.damp(droneGroupRef.current.rotation.z, targetRoll, 8, delta);
      droneGroupRef.current.rotation.x = THREE.MathUtils.damp(droneGroupRef.current.rotation.x, targetPitch, 8, delta);
      droneGroupRef.current.rotation.y = THREE.MathUtils.damp(droneGroupRef.current.rotation.y, targetYaw, 10, delta);
    }

    // 3. Dynamic soft contact shadow update (scales and blurs with altitude)
    if (shadowMeshRef.current && droneGroupRef.current) {
      const currentAlt = droneGroupRef.current.position.y;
      // Shadow follows drone X and Z on the ground plane (y = 0.02)
      shadowMeshRef.current.position.x = droneGroupRef.current.position.x;
      shadowMeshRef.current.position.z = droneGroupRef.current.position.z;
      
      // Shadow radius expands with altitude, opacity decreases with altitude
      const altFactor = Math.max(0.1, currentAlt);
      const shadowScale = (1.2 + altFactor * 0.12) * scale;
      shadowMeshRef.current.scale.set(shadowScale, shadowScale, shadowScale);

      const mat = shadowMeshRef.current.material as THREE.MeshBasicMaterial;
      if (mat) {
        mat.opacity = Math.max(0.04, 0.45 / (1 + altFactor * 0.08));
      }
    }
  });

  return (
    <>
      {/* Ground Contact Shadow */}
      <mesh
        ref={shadowMeshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[position[0], 0.02, position[2]]}
      >
        <planeGeometry args={[2.5, 2.5]} />
        <meshBasicMaterial
          map={shadowTexture}
          transparent
          opacity={0.4}
          depthWrite={false}
        />
      </mesh>

      {/* Drone Rig Group */}
      <group
        ref={droneGroupRef}
        position={[position[0], position[1], position[2]]}
        rotation={[rotation[0], rotation[1], rotation[2]]}
        scale={[scale, scale, scale]}
      >
        {/* Central Main Body (Aerodynamic lozenge / chamfered chassis) */}
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.7, 0.22, 0.85]} />
          <meshStandardMaterial color={bodyColor} roughness={0.3} metalness={0.15} />
        </mesh>

        {/* Top Aerodynamic Canopy */}
        <mesh castShadow position={[0, 0.12, -0.04]}>
          <boxGeometry args={[0.5, 0.1, 0.65]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.1} />
        </mesh>

        {/* GNSS Mast / Receiver Dome on top */}
        <mesh position={[0, 0.2, -0.15]}>
          <cylinderGeometry args={[0.08, 0.1, 0.08, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
        </mesh>

        {/* Status Beacon LED (Solid subtle status, non-neon) */}
        <mesh position={[0, 0.24, -0.15]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>

        {/* 4 Carbon Arms & Motor Pods */}
        {armPositions.map((arm, i) => (
          <group key={i}>
            {/* Structural Arm Strut */}
            <mesh
              position={[arm.x * 0.5, -0.02, arm.z * 0.5]}
              rotation={[0, -arm.angle + Math.PI / 2, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.035, 0.035, armRadius, 8]} />
              <meshStandardMaterial color="#475569" roughness={0.7} metalness={0.5} />
            </mesh>

            {/* Motor Pod Cylinder */}
            <mesh position={[arm.x, 0.02, arm.z]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.14, 16]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.6} />
            </mesh>

            {/* Landing Skid Tip under arm */}
            <mesh position={[arm.x, -0.16, arm.z]}>
              <cylinderGeometry args={[0.02, 0.02, 0.24, 8]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>

            {/* Rotor Group (Blades + Motion Blur Disc) */}
            <group ref={rotorRefs[i]} position={[arm.x, 0.11, arm.z]}>
              {/* Physical 2-blade Propeller */}
              <mesh castShadow>
                <boxGeometry args={[0.7, 0.015, 0.06]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.2} />
              </mesh>
              {/* Propeller Center Cap */}
              <mesh position={[0, 0.02, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
                <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
              </mesh>
              {/* Semi-transparent Motion-Blur Disc */}
              <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.08, 0.38, 24]} />
                <meshBasicMaterial
                  color="#94a3b8"
                  transparent
                  opacity={isSpinning ? 0.32 : 0}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            </group>
          </group>
        ))}

        {/* 2-Axis Gimbal Mount under front */}
        <group position={[0, -0.16, 0.22]}>
          {/* Gimbal Yaw Bracket */}
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>

          {/* Spherical Gimbal Camera Body */}
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <mesh position={[0, -0.06, 0]} castShadow>
              <sphereGeometry args={[0.11, 16, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} />
            </mesh>

            {/* Lens Barrel */}
            <mesh position={[0, -0.06, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.06, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.4} />
            </mesh>

            {/* Distinctive Accent-Coloured Camera Ring */}
            <mesh position={[0, -0.06, 0.135]}>
              <torusGeometry args={[0.072, 0.009, 12, 24]} />
              <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.6} />
            </mesh>

            {/* Dark Camera Glass Lens Optic */}
            <mesh position={[0, -0.06, 0.13]}>
              <circleGeometry args={[0.065, 16]} />
              <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.9} />
            </mesh>

            {/* Translucent Camera Frustum Projection */}
            {showFrustum && (
              <group ref={frustumRef} position={[0, -0.06, 0.14]} rotation={[Math.PI, 0, 0]}>
                {/* Translucent volumetric cone */}
                <mesh geometry={frustumGeo}>
                  <meshBasicMaterial
                    color={accentColor}
                    transparent
                    opacity={0.12}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
                {/* Crisp bounding frustum wire lines */}
                <lineSegments geometry={frustumWireGeo}>
                  <lineBasicMaterial color={accentColor} transparent opacity={0.45} />
                </lineSegments>
              </group>
            )}
          </group>
        </group>
      </group>
    </>
  );
};
