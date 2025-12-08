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
      <div className="relative w-full h-screen bg-gradient-to-b from-[#1a1410] via-[#2d1f0a] to-[#0a0805]">
        <Canvas gl={{ antialias: false, toneMappingExposure: 1.5 }} dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 2, 20]} fov={45} />
          <CameraController isTreeForm={isTreeForm} />
          
          {/* 金色渐变背景 - 从深金色到暖棕金色 */}
          <color attach="background" args={['#2d1f0a']} />
          
          {/* 金色雾效增加梦幻感 */}
          <fog attach="fog" args={['#3d2510', 12, 50]} />
          
          {/* Environment is key for Gold reflections */}
          <Environment preset="city" />

          {/* Key Light - Warm Golden Bath */}
          <spotLight
            position={[10, 20, 10]}
            angle={0.6}
            penumbra={0.5}
            intensity={35}
            color="#FFE4AA"
            castShadow
          />
          
          {/* Fill Light (Warm Gold) - 增强亮度 */}
          <pointLight position={[-10, 8, -10]} intensity={18} color="#FFAA44" />
          
          {/* Rim Light for contour */}
          <spotLight position={[0, 10, -15]} intensity={22} color="#FFE4AA" angle={1} penumbra={1} />
          
          {/* Additional golden ambient lights for dreamy effect - 增强 */}
          <pointLight position={[15, 5, 15]} intensity={12} color="#FFD700" />
          <pointLight position={[-15, 5, -15]} intensity={12} color="#FFAA00" />
          
          {/* 新增：顶部金色光晕 */}
          <pointLight position={[0, 15, 0]} intensity={15} color="#FFE4AA" />
          
          {/* 新增：底部暖光 */}
          <pointLight position={[0, -5, 0]} intensity={8} color="#FF9944" />
          
          {/* Global warm wash - 更明亮的金色环境光 */}
          <ambientLight intensity={1.5} color="#4d3820" />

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
            <Vignette eskil={false} offset={0.05} darkness={0.5} />
          </EffectComposer>
        </Canvas>
        
        <UIOverlay />
        <Loader />
      </div>
    </AppContext.Provider>
  );
};

export default App;