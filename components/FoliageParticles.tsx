import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateTreePositions, generateScatterPositions } from '../utils/geometry';

interface FoliageProps {
  isTreeForm: boolean;
  count: number;
}

// Custom Shader Material for performance and visual effects
const FoliageMaterial = {
  vertexShader: `
    uniform float uTime;
    uniform float uProgress; // 0.0 = Scattered, 1.0 = Tree
    
    attribute vec3 aTreePos;
    attribute vec3 aScatterPos;
    attribute float aRandom;
    
    varying float vAlpha;
    varying vec3 vColor;

    // Cubic easing for smooth transition
    float easeInOutCubic(float x) {
      return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
    }

    void main() {
      // Interpolate positions
      float t = easeInOutCubic(uProgress);
      
      // TEST: Log the progress value by affecting color
      // If t changes, we'll see color change
      vec3 finalPos = mix(aScatterPos, aTreePos, t);
      
      // DIAGNOSTIC: Uncomment to force scatter position
      // if (uProgress < 0.5) {
      //   finalPos = aScatterPos;
      // }
      
      // Add breathing/floating effect
      float noiseAmp = mix(5.0, 0.1, t);
      float breath = sin(uTime * 1.5 + aRandom * 10.0) * noiseAmp;
      vec3 pseudoNormal = normalize(finalPos + vec3(0.001));
      finalPos += pseudoNormal * breath * (1.0 - t * 0.5);
      
      // Extra chaos when scattered
      vec3 chaos = vec3(
          sin(aRandom * 100.0 + uTime),
          cos(aRandom * 50.0 + uTime),
          sin(aRandom * 300.0)
      ) * (1.0 - t) * 2.0;
      finalPos += chaos;
      
      // Spiral effect during transition
      float spiral = sin(finalPos.y * 3.0 + uTime * 2.0) * (1.0 - t) * 0.5;
      finalPos.x += spiral;

      // CRITICAL: Use finalPos in modelViewMatrix transformation
      vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
      
      // Size attenuation
      // Make particles larger when scattered (t=0) to fill space visually
      float sizeMult = 1.0 + (1.0 - t) * 1.5; 
      gl_PointSize = (70.0 * aRandom + 20.0) * sizeMult * (1.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
      
      // Pass varying to fragment
      vAlpha = 0.8 + 0.2 * sin(uTime * 3.0 + aRandom * 100.0);
      
      // Color mixing: Rich Emerald to Bright Gold
      vec3 emerald = vec3(0.0, 0.5, 0.25);
      vec3 gold = vec3(1.0, 0.85, 0.4);
      
      // Increase gold particles for more golden atmosphere
      // More particles get gold treatment, especially when scattered
      float goldMix = smoothstep(0.4, 1.0, aRandom); // Changed from 0.6 to 0.4
      
      // When scattered, everything is brighter and more golden
      float scatterBright = (1.0 - t) * 0.6; // Increased from 0.4 to 0.6
      
      // Blend more towards gold overall
      vColor = mix(emerald, gold, goldMix * 0.8 * t + scatterBright + 0.3); // Added +0.3 base gold
    }
  `,
  fragmentShader: `
    varying float vAlpha;
    varying vec3 vColor;
    
    void main() {
      // Circular particle with soft core
      vec2 center = gl_PointCoord - 0.5;
      float dist = length(center);
      if (dist > 0.5) discard;
      
      // Hot center, soft glow edge
      float strength = 1.0 - (dist * 2.0);
      strength = pow(strength, 2.0);
      
      // Make the color pop (HDR-like)
      vec3 finalColor = vColor * 3.0; 
      
      gl_FragColor = vec4(finalColor, vAlpha * strength);
      
      // Tone mapping fix approximation
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
};

export const FoliageParticles: React.FC<FoliageProps> = ({ isTreeForm, count }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  // Current animation progress (0 to 1)
  const progress = useRef(1); // Start at tree state (1)
  const targetProgress = useRef(1);

  useLayoutEffect(() => {
    targetProgress.current = isTreeForm ? 1 : 0;
    console.log('FoliageParticles: isTreeForm changed to', isTreeForm, 'targetProgress:', targetProgress.current);
  }, [isTreeForm]);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Smooth lerp to target state
      const speed = 1.2;
      progress.current = THREE.MathUtils.damp(
        progress.current,
        targetProgress.current,
        speed,
        delta
      );
      
      shaderRef.current.uniforms.uProgress.value = progress.current;
      
      // Debug log every 60 frames
      if (Math.floor(state.clock.elapsedTime * 60) % 60 === 0) {
        console.log('FoliageParticles progress:', progress.current.toFixed(3), 'target:', targetProgress.current);
      }
    }
  });

  const { positions, scatterPositions, randoms } = useMemo(() => {
    const safeCount = count + 2000;
    // fillVolume = true so it looks "filled" inside
    const treePos = generateTreePositions(safeCount, 6, 3.2, true);
    // Larger scatter radius for better spacing
    const scatterPos = generateScatterPositions(safeCount, 25);
    const rands = new Float32Array(safeCount);
    
    for(let i=0; i<safeCount; i++) rands[i] = Math.random();

    return {
      positions: treePos,
      scatterPositions: scatterPos,
      randoms: rands
    };
  }, [count]);

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTreePos"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScatterPos"
          count={scatterPositions.length / 3}
          array={scatterPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-normal"
          count={positions.length / 3}
          array={new Float32Array(positions.length).fill(0)}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        attach="material"
        args={[{
          vertexShader: FoliageMaterial.vertexShader,
          fragmentShader: FoliageMaterial.fragmentShader,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uProgress: { value: 1 }
          }
        }]}
      />
    </points>
  );
};