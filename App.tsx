import React, { useState, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Loader, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { TreeExperience } from './components/TreeExperience';
import { UIOverlay } from './components/UIOverlay';
import * as THREE from 'three';

// Application State Context
interface AppState {
  isTreeForm: boolean;
  toggleForm: () => void;
}

export const AppContext = React.createContext<AppState>({
  isTreeForm: true,
  toggleForm: () => {},
});

// Camera Controller Component
const CameraController: React.FC<{ isTreeForm: boolean }> = ({ isTreeForm }) => {
  const controlsRef = useRef<any>(null);
  
  useFrame((state, delta) => {
    if (controlsRef.current) {
      // Target distance: far when tree (20), close when scattered (12)
      const targetDistance = isTreeForm ? 20 : 12;
      const currentDistance = controlsRef.current.getDistance();
      
      // Smooth interpolation
      const newDistance = THREE.MathUtils.damp(currentDistance, targetDistance, 2.0, delta);
      
      // Update camera position while maintaining the look-at point
      const direction = new THREE.Vector3();
      state.camera.getWorldDirection(direction);
      direction.negate().normalize();
      
      const target = controlsRef.current.target;
      state.camera.position.copy(target).add(direction.multiplyScalar(newDistance));
      
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      maxPolarAngle={Math.PI / 1.9}
      minPolarAngle={Math.PI / 3}
      minDistance={6}
      maxDistance={30}
      autoRotate={true}
      autoRotateSpeed={0.5}
    />
  );
};

const App: React.FC = () => {
  const [isTreeForm, setIsTreeForm] = useState(true);

  const toggleForm = () => {
    setIsTreeForm((prev) => !prev);
  };

  return (
    <AppContext.Provider value={{ isTreeForm, toggleForm }}>
      <div className="relative w-full h-screen bg-[#020502]">
        <Canvas gl={{ antialias: false, toneMappingExposure: 1.5 }} dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 2, 20]} fov={45} />
          <CameraController isTreeForm={isTreeForm} />
          
          <color attach="background" args={['#050805']} />
          <fog attach="fog" args={['#050805', 10, 50]} />
          
          {/* Environment is key for Gold reflections */}
          <Environment preset="city" />

          {/* Key Light - Warm Golden Bath */}
          <spotLight 
            position={[10, 20, 10]} 
            angle={0.6} 
            penumbra={0.5} 
            intensity={25} 
            color="#FFDD55" 
            castShadow
          />
          
          {/* Fill Light (Warm Gold) */}
          <pointLight position={[-10, 8, -10]} intensity={8} color="#FF9900" />
          
          {/* Rim Light for contour */}
          <spotLight position={[0, 10, -15]} intensity={15} color="#CCFFDD" angle={1} penumbra={1} />
          
          {/* Global warm wash */}
          <ambientLight intensity={0.8} color="#221100" />

          <Suspense fallback={null}>
            <TreeExperience isTreeForm={isTreeForm} />
          </Suspense>

          <EffectComposer enableNormalPass={false}>
            <Bloom 
              luminanceThreshold={1.1} 
              mipmapBlur 
              intensity={1.2} 
              radius={0.6}
            />
            <Vignette eskil={false} offset={0.1} darkness={0.7} />
          </EffectComposer>
        </Canvas>
        
        <UIOverlay />
        <Loader />
      </div>
    </AppContext.Provider>
  );
};

export default App;