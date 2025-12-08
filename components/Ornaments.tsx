import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateTreePositions, generateScatterPositions } from '../utils/geometry';

interface OrnamentGroupProps {
  isTreeForm: boolean;
  type: 'box' | 'sphere' | 'star' | 'diamond' | 'cone';
  count: number;
  color: string;
  scale: number;
  weight: number;
  emissiveBoost?: number;
  roughness?: number;
  fillVolume?: boolean;
}

const OrnamentGroup: React.FC<OrnamentGroupProps> = ({ 
  isTreeForm, 
  type, 
  count, 
  color, 
  scale, 
  weight, 
  emissiveBoost = 0,
  roughness = 0.05,
  fillVolume = false
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const instanceProgress = useRef<Float32Array>(new Float32Array(count).fill(1));

  // Pre-calculate positions
  const data = useMemo(() => {
    // Tighter clustering for tree, fillVolume allows inner placement
    const treePos = generateTreePositions(count, 5.8, 2.6, fillVolume);
    // Smaller scatter radius for ornaments to stay closer
    const scatterPos = generateScatterPositions(count, 8);
    const rotations = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    
    for(let i=0; i<count; i++) {
        rotations[i*3] = Math.random() * Math.PI;
        rotations[i*3+1] = Math.random() * Math.PI;
        rotations[i*3+2] = Math.random() * Math.PI;
        randoms[i] = Math.random();
    }

    return { treePos, scatterPos, rotations, randoms };
  }, [count, fillVolume]);

  const tempObj = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const target = isTreeForm ? 1 : 0;
    
    for (let i = 0; i < count; i++) {
      const currentP = instanceProgress.current[i];
      const speed = (2.0 / weight) + (data.randoms[i] * 0.5);
      
      const nextP = THREE.MathUtils.damp(currentP, target, speed, delta);
      instanceProgress.current[i] = nextP;

      const tx = THREE.MathUtils.lerp(data.scatterPos[i * 3], data.treePos[i * 3], nextP);
      const ty = THREE.MathUtils.lerp(data.scatterPos[i * 3 + 1], data.treePos[i * 3 + 1], nextP);
      const tz = THREE.MathUtils.lerp(data.scatterPos[i * 3 + 2], data.treePos[i * 3 + 2], nextP);

      tempObj.position.set(tx, ty, tz);
      
      const time = state.clock.elapsedTime;
      // Rotate while floating
      tempObj.rotation.set(
        data.rotations[i * 3] + time * 0.3 * (1 - nextP),
        data.rotations[i * 3 + 1] + time * 0.2,
        data.rotations[i * 3 + 2] + time * 0.1 * (1 - nextP)
      );

      const s = scale * (0.5 + 0.5 * nextP);
      tempObj.scale.set(s, s, s);

      tempObj.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObj.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const geometry = useMemo(() => {
    if (type === 'box') return new THREE.BoxGeometry(1, 1, 1);
    if (type === 'sphere') return new THREE.SphereGeometry(1, 32, 32);
    if (type === 'star') return new THREE.OctahedronGeometry(1, 0);
    if (type === 'diamond') return new THREE.IcosahedronGeometry(1, 0);
    if (type === 'cone') return new THREE.ConeGeometry(0.5, 1, 16);
    return new THREE.BoxGeometry(1,1,1);
  }, [type]);

  // Luxury Metallic Material - Slightly increased brightness
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: color,
    roughness: roughness, 
    metalness: 1.0, 
    emissive: color,
    emissiveIntensity: 0.3 + emissiveBoost,
    envMapIntensity: 2.5, 
  }), [color, emissiveBoost, roughness]);

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />
  );
};

export const Ornaments: React.FC<{ isTreeForm: boolean }> = ({ isTreeForm }) => {
  return (
    <group>
      {/* Heavy Gold Blocks - Foundation */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="box" 
        count={80} 
        color="#FFD700" 
        scale={0.3} 
        weight={3.0} 
        emissiveBoost={0.6}
        roughness={0.05}
        fillVolume={false} 
      />

      {/* Red Velvet Gifts */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="box" 
        count={60} 
        color="#AA0000" 
        scale={0.35} 
        weight={3.5} 
        emissiveBoost={0.25}
        fillVolume={true}
      />

      {/* Amethyst (Purple) Gifts */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="box" 
        count={40} 
        color="#9933FF" 
        scale={0.3} 
        weight={3.2} 
        emissiveBoost={0.3}
        fillVolume={true}
      />

      {/* Sapphire (Blue) Spheres */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="sphere" 
        count={60} 
        color="#0077DD" 
        scale={0.25} 
        weight={1.6} 
        emissiveBoost={0.3}
        roughness={0.02}
        fillVolume={true}
      />

      {/* Emerald Spheres */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="sphere" 
        count={100} 
        color="#007733" 
        scale={0.22} 
        weight={1.5}
        emissiveBoost={0.1}
        fillVolume={true} 
      />

      {/* Rose Gold Accents */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="sphere" 
        count={50} 
        color="#F0CFC8" 
        scale={0.2} 
        weight={1.3} 
        emissiveBoost={0.1}
        roughness={0.1}
        fillVolume={true} 
      />

      {/* Silver Reflectors - Consistent brightness */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="sphere" 
        count={80} 
        color="#BBBBBB"
        scale={0.18} 
        weight={1.2} 
        emissiveBoost={0.4}
        roughness={0.08}
        fillVolume={true}
      />

      {/* Magic Stars/Lights - Consistent brightness */}
       <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="star" 
        count={200}
        color="#FFFFBB"
        scale={0.08} 
        weight={0.5} 
        emissiveBoost={1.2}
        fillVolume={true}
      />
      
      {/* Diamonds - Consistent brightness */}
      <OrnamentGroup 
        isTreeForm={isTreeForm} 
        type="diamond" 
        count={50} 
        color="#CCCCCC"
        scale={0.15} 
        weight={0.8} 
        emissiveBoost={0.5}
        roughness={0.05}
        fillVolume={false}
      />
    </group>
  );
};