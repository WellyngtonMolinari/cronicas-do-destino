import React, { useState, useEffect } from 'react';
import { Sparkles, Compass, Sword, Shield, Map } from 'lucide-react';

const LORE_TIPS = [
  "A fogueira restaura suas energias, mas atrai olhares indiscretos na calada da noite.",
  "Mantenha sempre um curativo e uma tocha no inventário; a escuridão é o menor dos seus problemas.",
  "Atributos influenciam diretamente nas suas rolagens de dados. A força bruta nem sempre resolve tudo.",
  "Um equipamento com espaço de duas mãos bloqueia o uso de escudos.",
  "O Mestre pode notar seu cansaço se você tomar muitas ações consecutivas sem descanso.",
  "Inimigos hostis atacam primeiro; inimigos cautelosos podem ser persuadidos."
];

export const LoadingScreen: React.FC = () => {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex(Math.floor(Math.random() * LORE_TIPS.length));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-screen w-full relative overflow-hidden bg-stone-950 text-stone-200">
      
      {/* Background Effect */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/10 via-stone-950 to-stone-950 animate-pulse" style={{ animationDuration: '4s' }}></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-2xl p-6 text-center">
        
        {/* Animated Loading Icon */}
        <div className="relative mb-8">
          <div className="w-20 h-20 rounded-full border-t-2 border-r-2 border-amber-500/80 animate-spin absolute inset-0 mix-blend-screen" style={{ animationDuration: '3s' }}></div>
          <div className="w-20 h-20 rounded-full border-b-2 border-l-2 border-amber-300/50 animate-spin absolute inset-0 mix-blend-screen" style={{ animationDuration: '2s', animationDirection: 'reverse' }}></div>
          <div className="w-20 h-20 rounded-full bg-stone-900/50 flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.1)] relative">
            <Sparkles className="w-8 h-8 text-amber-500 animate-pulse" />
          </div>
        </div>

        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 tracking-widest uppercase font-serif mb-4">
          Forjando o Destino
        </h2>
        
        <p className="text-stone-400 text-sm animate-pulse mb-12">
          O Mestre está preparando o mundo e tecendo as teias da sua jornada...
        </p>

        {/* Tip Box */}
        <div className="bg-stone-900/60 border border-stone-800/80 rounded-xl p-5 max-w-md w-full relative overflow-hidden shadow-xl min-h-[120px] flex flex-col justify-center">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500/30 to-transparent"></div>
          <div className="flex items-center gap-2 justify-center mb-3 text-stone-500">
            <Compass className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Dica do Mestre</span>
          </div>
          <p className="text-stone-300 text-sm font-serif italic leading-relaxed transition-opacity duration-500">
            "{LORE_TIPS[tipIndex]}"
          </p>
        </div>
      </div>
    </div>
  );
};
