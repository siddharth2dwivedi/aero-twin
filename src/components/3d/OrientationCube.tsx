import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface OrientationCubeProps {
  mainCamera?: THREE.Camera;
}

export const OrientationCube: React.FC<OrientationCubeProps> = ({ mainCamera }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current && mainCamera) {
      // Sync rotation with main camera inverse
      groupRef.current.quaternion.copy(mainCamera.quaternion).invert();
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Central 3D Cube */}
      <mesh>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
        <meshStandardMaterial
          color="#f8fafc"
          roughness={0.4}
          metalness={0.1}
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>

      {/* Axis Lines */}
      {/* X: East (Red) */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, 1.1, 0, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#ef4444" linewidth={2} />
      </lineSegments>

      {/* Y: Up (Green) */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, 0, 1.1, 0]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#10b981" linewidth={2} />
      </lineSegments>

      {/* Z: North (Blue / Accent) */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, 0, 0, 1.1]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#0284c7" linewidth={2} />
      </lineSegments>

      {/* North Arrow Pointer on Top */}
      <mesh position={[0, 0.7, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
    </group>
  );
};

