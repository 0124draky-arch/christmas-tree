import React, { useContext } from 'react';
import { AppContext } from '../App';

export const UIOverlay: React.FC = () => {
  const { isTreeForm, toggleForm } = useContext(AppContext);

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-4 md:p-8 lg:p-12 z-10">
      
      {/* Header - 移动端更紧凑 */}
      <header className="flex flex-col items-start space-y-1 md:space-y-2 pointer-events-auto">
        <h1 className="text-2xl md:text-4xl lg:text-6xl text-[#FFD700] font-display font-bold tracking-widest drop-shadow-[0_2px_10px_rgba(255,215,0,0.3)]">
          ARIX
        </h1>
        <p className="text-white/80 font-body tracking-wider text-[10px] md:text-sm lg:text-base uppercase border-l-2 border-[#FFD700] pl-2 md:pl-4">
          Signature Interactive Collection
        </p>
      </header>

      {/* Controls - 移动端简化 */}
      <div className="flex flex-col items-center md:items-end space-y-3 md:space-y-6 pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-md p-3 md:p-6 border border-[#FFD700]/30 rounded-lg flex flex-col items-center space-y-2 md:space-y-4 w-full max-w-[280px] md:max-w-sm">
          <p className="text-[#FFD700] font-display text-sm md:text-lg text-center">
            Experience the Magic
          </p>
          
          {/* 移动端隐藏详细描述，只在中等屏幕以上显示 */}
          <p className="hidden md:block text-white/70 text-xs text-center font-body leading-relaxed">
            Toggle between the ethereal chaotic particles and the assembled ceremonial form.
            Observe the different weights of the ornaments as they traverse the void.
          </p>
          
          {/* 移动端显示简短描述 */}
          <p className="md:hidden text-white/70 text-[10px] text-center font-body leading-relaxed">
            Toggle between particles and tree form
          </p>
          
          <button
            onClick={toggleForm}
            className={`
              group relative px-6 md:px-8 py-2 md:py-3 w-full overflow-hidden transition-all duration-500 ease-out
              border border-[#FFD700]
              ${isTreeForm ? 'bg-[#FFD700]/10' : 'bg-transparent'}
              hover:bg-[#FFD700]
            `}
          >
            <span className={`
              absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-gray-700
            `}></span>
            <span className={`
              font-display tracking-[0.2em] uppercase text-xs md:text-sm font-bold transition-colors duration-300
              ${isTreeForm ? 'text-[#FFD700]' : 'text-white'}
              group-hover:text-black
            `}>
              {isTreeForm ? 'Scatter' : 'Assemble'}
            </span>
          </button>
        </div>

        {/* 系统信息 - 移动端更小 */}
        <div className="text-white/30 text-[8px] md:text-[10px] font-mono tracking-widest">
          SYS.RENDER.v19 // 3D.INTERACTIVE
        </div>
      </div>
    </div>
  );
};