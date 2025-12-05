import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { MathUtils } from 'three';
import { FoliageParticles } from './FoliageParticles';
import { Ornaments } from './Ornaments';
import { Floor } from './Floor';
import { TopStar } from './TopStar';
import { Ribbons } from './Ribbons';

interface TreeExperienceProps {
  isTreeForm: boolean;
}

export const TreeExperience: React.FC<TreeExperienceProps> = ({ isTreeForm }) => {
  // Shared transition logic could go here, but we pass the state down
  // to let each system handle its specific transition physics (weight)
  
  // Group rotation for subtle idle movement
  const groupRef = useRef<any>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.rotation.y = Math.sin(t * 0.05) * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[0, -2.5, 0]}>
      {/* The main star on top */}
      <TopStar isTreeForm={isTreeForm} />
      
      <FoliageParticles isTreeForm={isTreeForm} count={8000} />
      <Ribbons isTreeForm={isTreeForm} />
      <Ornaments isTreeForm={isTreeForm} />
      <Floor />
      
      {/* Ambient Winter Magic - Gold Sparkles */}
      <Sparkles 
        count={500} 
        scale={[20, 20, 20]} 
        size={4} 
        speed={0.4} 
        opacity={0.5}
        color="#FFD700"
        position={[0, 5, 0]}
      />
    </group>
  );
};