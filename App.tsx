import React, { useState, Suspense, useRef, useEffect } from 'react';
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
  const isTransitioning = useRef(false);
  const previousState = useRef(isTreeForm);
  const transitionStartTime = useRef(0);
  const transitionDuration = 1.5; // seconds
  const startDistance = useRef(20); // Store the distance at transition start
  
  useEffect(() => {
    // Detect state change
    if (previousState.current !== isTreeForm) {
      isTransitioning.current = true;
      transitionStartTime.current = 0; // Will be set in useFrame
      if (controlsRef.current) {
        startDistance.current = controlsRef.current.getDistance();
      }
      previousState.current = isTreeForm;
    }
  }, [isTreeForm]);
  
  useFrame((state, delta) => {
    if (!controlsRef.current) return;
    
    // Handle transition
    if (isTransitioning.current) {
      // Initialize transition start time on first frame
      if (transitionStartTime.current === 0) {
        transitionStartTime.current = state.clock.elapsedTime;
      }
      
      const elapsed = state.clock.elapsedTime - transitionStartTime.current;
      const progress = Math.min(elapsed / transitionDuration, 1);
      
      if (progress < 1) {
        // During transition, smoothly move camera to target distance
        const targetDistance = isTreeForm ? 20 : 12; // Tree: 20, Scattered: 12
        const currentDistance = controlsRef.current.getDistance();
        
        // Smooth interpolation
        const newDistance = THREE.MathUtils.lerp(
          startDistance.current,
          targetDistance,
          progress
        );
        
        // Update camera position while maintaining the look-at point
        const direction = new THREE.Vector3();
        state.camera.getWorldDirection(direction);
        direction.negate().normalize();
        
        const target = controlsRef.current.target;
        state.camera.position.copy(target).add(direction.multiplyScalar(newDistance));
      } else {
        // Transition complete, allow user control
        isTransitioning.current = false;
      }
    }
    
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      enableRotate={true}
      maxPolarAngle={Math.PI / 1.9}
      minPolarAngle={Math.PI / 3}
      minDistance={3}
      maxDistance={50}
      autoRotate={true}
      autoRotateSpeed={0.5}
      zoomSpeed={1.0}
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
        <Canvas gl={{ antialias: false, toneMappingExposure: 1.6 }} dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 2, 20]} fov={45} />
          <CameraController isTreeForm={isTreeForm} />
          
          <color attach="background" args={['#0a0a05']} />
          <fog attach="fog" args={['#1a1505', 15, 60]} />
          
          {/* Environment is key for Gold reflections */}
          <Environment preset="city" />

          {/* Key Light - Warm Golden Bath */}
          <spotLight
            position={[10, 20, 10]}
            angle={0.6}
            penumbra={0.5}
            intensity={35}
            color="#FFDD55"
            castShadow
          />
          
          {/* Fill Light (Warm Gold) */}
          <pointLight position={[-10, 8, -10]} intensity={14} color="#FF9900" />
          
          {/* Rim Light for contour */}
          <spotLight position={[0, 10, -15]} intensity={22} color="#FFE4AA" angle={1} penumbra={1} />
          
          {/* Additional golden ambient lights for dreamy effect */}
          <pointLight position={[15, 5, 15]} intensity={10} color="#FFD700" />
          <pointLight position={[-15, 5, -15]} intensity={10} color="#FFAA00" />
          
          {/* Top golden spotlight for extra illumination */}
          <spotLight position={[0, 25, 0]} intensity={25} color="#FFF4D6" angle={0.8} penumbra={0.6} />
          
          {/* Side golden accent lights */}
          <pointLight position={[20, 10, 0]} intensity={10} color="#FFEB3B" />
          <pointLight position={[-20, 10, 0]} intensity={10} color="#FFC107" />
          
          {/* Front golden wash */}
          <pointLight position={[0, 5, 20]} intensity={12} color="#FFD700" />
          
          {/* Global warm wash - more golden */}
          <ambientLight intensity={1.2} color="#443300" />

          <Suspense fallback={null}>
            <TreeExperience isTreeForm={isTreeForm} />
          </Suspense>

          <EffectComposer enableNormalPass={false}>
            <Bloom 
              luminanceThreshold={1.0} 
              mipmapBlur 
              intensity={1.5} 
              radius={0.7}
            />
            <Vignette eskil={false} offset={0.1} darkness={0.65} />
          </EffectComposer>
        </Canvas>
        
        <UIOverlay />
        <Loader />
      </div>
    </AppContext.Provider>
  );
};

export default App;