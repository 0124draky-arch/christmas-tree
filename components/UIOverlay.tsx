import React, { useContext } from 'react';
import { AppContext } from '../App';

export const UIOverlay: React.FC = () => {
  const { isTreeForm, toggleForm } = useContext(AppContext);

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10">
      
      {/* Header */}
      <header className="flex flex-col items-start space-y-2 pointer-events-auto">
        <h1 className="text-4xl md:text-6xl text-[#FFD700] font-display font-bold tracking-widest drop-shadow-[0_2px_10px_rgba(255,215,0,0.3)]">
          ARIX
        </h1>
        <p className="text-white/80 font-body tracking-wider text-sm md:text-base uppercase border-l-2 border-[#FFD700] pl-4">
          Signature Interactive Collection
        </p>
      </header>

      {/* Controls */}
      <div className="flex flex-col items-center md:items-end space-y-6 pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-md p-6 border border-[#FFD700]/30 rounded-lg flex flex-col items-center space-y-4 max-w-sm">
          <p className="text-[#FFD700] font-display text-lg text-center">
            Experience the Magic
          </p>
          <p className="text-white/70 text-xs text-center font-body leading-relaxed">
            Toggle between the ethereal chaotic particles and the assembled ceremonial form. 
            Observe the different weights of the ornaments as they traverse the void.
          </p>
          
          <button
            onClick={toggleForm}
            className={`
              group relative px-8 py-3 w-full overflow-hidden transition-all duration-500 ease-out
              border border-[#FFD700] 
              ${isTreeForm ? 'bg-[#FFD700]/10' : 'bg-transparent'}
              hover:bg-[#FFD700]
            `}
          >
            <span className={`
              absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-gray-700
            `}></span>
            <span className={`
              font-display tracking-[0.2em] uppercase text-sm font-bold transition-colors duration-300
              ${isTreeForm ? 'text-[#FFD700]' : 'text-white'}
              group-hover:text-black
            `}>
              {isTreeForm ? 'Scatter Elements' : 'Assemble Tree'}
            </span>
          </button>
        </div>

        <div className="text-white/30 text-[10px] font-mono tracking-widest">
          SYS.RENDER.v19 // 3D.INTERACTIVE
        </div>
      </div>
    </div>
  );
};