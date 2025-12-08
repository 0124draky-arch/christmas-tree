import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateSpiralPositions, generateScatterPositions } from '../utils/geometry';

interface RibbonsProps {
  isTreeForm: boolean;
}

export const Ribbons: React.FC<RibbonsProps> = ({ isTreeForm }) => {
  // High count to make segments overlap and appear continuous
  const count = 1200;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const instanceProgress = useRef<Float32Array>(new Float32Array(count).fill(1));

  const data = useMemo(() => {
    // Generate spiral path
    const { positions: treePos, rotations: treeRot } = generateSpiralPositions(count, 7.0, 3.8, 5);
    // Smaller scatter radius for ribbons to stay closer
    const scatterPos = generateScatterPositions(count, 7);
    
    const randoms = new Float32Array(count);
    for(let i=0; i<count; i++) randoms[i] = Math.random();

    return { treePos, treeRot, scatterPos, randoms };
  }, []);

  const tempObj = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const target = isTreeForm ? 1 : 0;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      const currentP = instanceProgress.current[i];
      // Ribbons flow faster/smoother
      const speed = 1.0 + data.randoms[i] * 0.5;
      const nextP = THREE.MathUtils.damp(currentP, target, speed, delta);
      instanceProgress.current[i] = nextP;

      // Position Lerp
      const tx = THREE.MathUtils.lerp(data.scatterPos[i * 3], data.treePos[i * 3], nextP);
      const ty = THREE.MathUtils.lerp(data.scatterPos[i * 3 + 1], data.treePos[i * 3 + 1], nextP);
      const tz = THREE.MathUtils.lerp(data.scatterPos[i * 3 + 2], data.treePos[i * 3 + 2], nextP);
      
      tempObj.position.set(tx, ty, tz);

      // Rotation Logic
      // Tree state: Aligned with spiral (treeRot)
      // Scatter state: Random chaotic spin
      const treeRx = data.treeRot[i*3];
      const treeRy = data.treeRot[i*3+1];
      const treeRz = data.treeRot[i*3+2];

      const scatterRx = time * (0.5 + data.randoms[i]);
      const scatterRy = time * (0.3 + data.randoms[i]);
      
      tempObj.rotation.set(
        THREE.MathUtils.lerp(scatterRx, treeRx, nextP),
        THREE.MathUtils.lerp(scatterRy, treeRy, nextP),
        THREE.MathUtils.lerp(scatterRx, treeRz, nextP) // Twist
      );

      // Scale: 
      // Overlap segments to look continuous
      const scaleW = 1.05; 
      // When scattered, make them smaller confetti
      const finalScale = 1.0 * nextP + 0.5 * (1 - nextP); 
      tempObj.scale.set(scaleW * finalScale, finalScale, finalScale);

      tempObj.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObj.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      {/* BoxGeometry: Width, Height (thickness), Depth */}
      {/* Longer width to connect segments */}
      <boxGeometry args={[0.2, 0.04, 0.01]} /> 
      <meshStandardMaterial 
        color="#FF0033" 
        emissive="#FF0000"
        emissiveIntensity={0.8}
        roughness={0.15}
        metalness={0.8}
        toneMapped={false} // Make it pierce through tone mapping
      />
    </instancedMesh>
  );
};