import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Loader, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { TreeExperience } from './components/TreeExperience';
import { UIOverlay } from './components/UIOverlay';

// Application State Context
interface AppState {
  isTreeForm: boolean;
  toggleForm: () => void;
}

export const AppContext = React.createContext<AppState>({
  isTreeForm: true,
  toggleForm: () => {},
});

const App: React.FC = () => {
  const [isTreeForm, setIsTreeForm] = useState(true);

  const toggleForm = () => {
    setIsTreeForm((prev) => !prev);
  };

  return (
    <AppContext.Provider value={{ isTreeForm, toggleForm }}>
      <div className="relative w-full h-screen bg-[#020502]">
        <Canvas gl={{ antialias: false, toneMappingExposure: 1.5 }} dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 2, 16]} fov={45} />
          <OrbitControls 
            enablePan={false} 
            maxPolarAngle={Math.PI / 1.9} 
            minPolarAngle={Math.PI / 3}
            minDistance={6}
            maxDistance={30}
            autoRotate={true}
            autoRotateSpeed={0.5}
          />
          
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