import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TopStarProps {
  isTreeForm: boolean;
}

export const TopStar: React.FC<TopStarProps> = ({ isTreeForm }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  
  // State for interpolation
  const progress = useRef(1); // 1 = tree, 0 = scatter
  
  // Create Star Shape
  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 1.0;
    const innerRadius = 0.4;
    
    for (let i = 0; i < points * 2; i++) {
      // Calculate angle, adding PI/2 to rotate so the top point is straight up
      const angle = (i * Math.PI) / points;
      // Alternate between outer and inner radius
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      
      // x and y coordinates (using sin/cos swap + offset to align top point)
      const x = Math.cos(angle + Math.PI / 2) * r;
      const y = Math.sin(angle + Math.PI / 2) * r;
      
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const extrudeSettings = {
      steps: 1,
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.05,
      bevelOffset: 0,
      bevelSegments: 3
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);
  
  // Position config
  const treePos = new THREE.Vector3(0, 6.2, 0); // Top of tree
  const scatterPos = useMemo(() => {
    // A distinct position away from the center to look truly "scattered"
    return new THREE.Vector3(-6, 8, 6); 
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    const target = isTreeForm ? 1 : 0;
    progress.current = THREE.MathUtils.damp(progress.current, target, 1.5, delta);
    
    // Position Interpolation
    meshRef.current.position.lerpVectors(scatterPos, treePos, progress.current);
    
    // Animation
    const time = state.clock.elapsedTime;
    
    // Rotation: Spin lazily when on tree, spin nicely when scattered
    // Tree form: Just Y axis
    // Scatter form: Tumble all axes
    const treeRotY = time * 0.5;
    const scatterRotX = time * 0.8;
    const scatterRotY = time * 0.5;
    const scatterRotZ = time * 0.3;

    if (isTreeForm && progress.current > 0.9) {
       meshRef.current.rotation.set(0, treeRotY, 0);
    } else {
       // Blend roughly towards chaotic rotation
       meshRef.current.rotation.set(
         THREE.MathUtils.lerp(scatterRotX, 0, progress.current),
         treeRotY, // Always keep some Y spin
         THREE.MathUtils.lerp(scatterRotZ, 0, progress.current)
       );
    }
    
    // Floating hover effect
    const hover = Math.sin(time * 2) * 0.1;
    meshRef.current.position.y += hover;

    // Flashing/Pulsing Emissive
    if (materialRef.current) {
        // Base intensity 2, pulses up to 4
        materialRef.current.emissiveIntensity = 2.0 + Math.sin(time * 3.0) * 1.5;
    }
  });

  return (
    <mesh ref={meshRef} geometry={starGeometry} frustumCulled={false}>
      <meshStandardMaterial 
        ref={materialRef}
        color="#FFD700"
        emissive="#FFAA00"
        emissiveIntensity={2}
        roughness={0.1}
        metalness={1}
      />
      {/* Inner bright core light */}
      <pointLight distance={10} intensity={8} color="#FFD700" decay={2} />
    </mesh>
  );
};