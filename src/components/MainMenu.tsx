import React, { useEffect } from 'react';
import { Play, FolderOpen, Settings, Info, Skull } from 'lucide-react';
import { sound } from '../utils/audio';

interface MainMenuProps {
  onNewGame: () => void;
  onLoadGame: () => void;
  onOptions: () => void;
  onCredits: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onNewGame,
  onLoadGame,
  onOptions,
  onCredits
}) => {
  useEffect(() => {
    // Start main menu ambience
    sound.startAmbience('fantasy', 'neutral');
  }, []);

  const handleAction = (action: () => void) => {
    sound.playButtonClick();
    action();
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-screen w-full relative overflow-hidden bg-stone-950 text-stone-200">
      
      {/* Animated Background layers */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/20 via-stone-950 to-stone-950 animate-pulse" style={{ animationDuration: '8s' }}></div>
        {/* Subtle grid pattern or texture */}
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-4xl p-6 sm:p-12">
        {/* Game Title & Logo */}
        <div className="flex flex-col items-center mb-16 animate-fade-in-up" style={{ animationDuration: '1.2s' }}>
          <div className="w-24 h-24 mb-6 rounded-full bg-stone-900/50 border border-amber-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.1)] relative">
            <Skull className="w-12 h-12 text-amber-500/80 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" strokeWidth={1.5} />
            <div className="absolute inset-0 rounded-full border border-amber-500/10 animate-ping" style={{ animationDuration: '3s' }}></div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 tracking-widest text-center uppercase font-serif drop-shadow-sm">
            Crônicas do Destino
          </h1>
          <div className="mt-4 flex items-center justify-center gap-4 w-full max-w-md">
            <div className="h-px bg-gradient-to-r from-transparent via-stone-500/50 to-transparent flex-1"></div>
            <p className="text-xs tracking-[0.3em] uppercase text-amber-500/80 font-bold">RPG Narrativo IA</p>
            <div className="h-px bg-gradient-to-r from-transparent via-stone-500/50 to-transparent flex-1"></div>
          </div>
        </div>

        {/* Menu Actions */}
        <div className="flex flex-col gap-4 w-full max-w-xs animate-fade-in-up" style={{ animationDelay: '0.4s', animationFillMode: 'both' }}>
          <button 
            onClick={() => handleAction(onNewGame)}
            className="group relative w-full flex items-center justify-center gap-3 py-4 bg-stone-900/80 hover:bg-amber-900/30 border border-stone-800 hover:border-amber-500/50 text-stone-300 hover:text-amber-300 transition-all duration-300 rounded-lg overflow-hidden"
          >
            <div className="absolute inset-0 w-0 bg-gradient-to-r from-amber-600/10 to-transparent transition-all duration-500 group-hover:w-full"></div>
            <Play className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform" />
            <span className="font-bold tracking-widest uppercase text-sm relative z-10">Novo Jogo</span>
          </button>

          <button 
            onClick={() => handleAction(onLoadGame)}
            className="group relative w-full flex items-center justify-center gap-3 py-4 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 hover:border-stone-600 text-stone-400 hover:text-stone-200 transition-all duration-300 rounded-lg overflow-hidden"
          >
            <FolderOpen className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform" />
            <span className="font-bold tracking-widest uppercase text-sm relative z-10">Carregar Jogo</span>
          </button>

          <button 
            onClick={() => handleAction(onOptions)}
            className="group relative w-full flex items-center justify-center gap-3 py-4 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 hover:border-stone-600 text-stone-400 hover:text-stone-200 transition-all duration-300 rounded-lg overflow-hidden"
          >
            <Settings className="w-5 h-5 relative z-10 group-hover:rotate-45 transition-transform duration-500" />
            <span className="font-bold tracking-widest uppercase text-sm relative z-10">Opções</span>
          </button>

          <button 
            onClick={() => handleAction(onCredits)}
            className="group relative w-full flex items-center justify-center gap-3 py-4 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 hover:border-stone-600 text-stone-400 hover:text-stone-200 transition-all duration-300 rounded-lg overflow-hidden"
          >
            <Info className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform" />
            <span className="font-bold tracking-widest uppercase text-sm relative z-10">Créditos</span>
          </button>
        </div>
      </div>
      
      {/* Footer Text */}
      <div className="absolute bottom-6 left-0 w-full text-center opacity-40">
        <p className="text-[10px] uppercase tracking-widest text-stone-500">v1.0.0 &copy; 2026</p>
      </div>
    </div>
  );
};
