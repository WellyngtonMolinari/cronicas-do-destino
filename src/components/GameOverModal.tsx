import React from 'react';
import { Skull, RotateCcw, PlusCircle, Award, Compass, Heart } from 'lucide-react';
import { GameSession } from '../types';
import { sound } from '../utils/audio';

interface GameOverModalProps {
  isOpen: boolean;
  reason?: string;
  session: GameSession;
  onRevive: () => void;
  onNewGame: () => void;
  onReview: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  reason,
  session,
  onRevive,
  onNewGame,
  onReview
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg animate-fade-in">
      <div className="w-full max-w-lg bg-stone-950 border border-red-900/60 rounded-2xl p-6 sm:p-8 shadow-2xl text-center relative overflow-hidden">
        {/* Ominous red glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-800/80 flex items-center justify-center mx-auto mb-4 text-red-400 shadow-xl animate-pulse">
          <Skull className="w-8 h-8" />
        </div>

        <h2 className="text-2xl font-black tracking-wider text-red-400 uppercase mb-2 font-serif">
          Seu Destino Chegou ao Fim
        </h2>

        <p className="text-sm text-stone-300 font-serif leading-relaxed mb-6 px-2">
          {reason || 'Suas feridas foram graves demais para continuar a jornada. As sombras deste mundo reivindicaram sua alma.'}
        </p>

        {/* Journey Summary Stats */}
        <div className="grid grid-cols-3 gap-2 mb-6 p-3.5 rounded-xl bg-stone-900/80 border border-stone-800 text-xs">
          <div>
            <span className="text-[10px] text-stone-500 uppercase font-semibold block">Capítulos</span>
            <span className="font-mono font-bold text-amber-400 text-base">{session.turnHistory.length}</span>
          </div>
          <div>
            <span className="text-[10px] text-stone-500 uppercase font-semibold block">Nível Final</span>
            <span className="font-mono font-bold text-stone-200 text-base">{session.character.level}</span>
          </div>
          <div>
            <span className="text-[10px] text-stone-500 uppercase font-semibold block">Moedas</span>
            <span className="font-mono font-bold text-amber-400 text-base">{session.character.gold}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => {
              sound.playHeal();
              onRevive();
            }}
            className="w-full sm:flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reviver com 50% de Vida</span>
          </button>

          <button
            onClick={() => {
              sound.playButtonClick();
              onNewGame();
            }}
            className="w-full sm:flex-1 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
          >
            <PlusCircle className="w-4 h-4 text-amber-400" />
            <span>Criar Nova Lenda</span>
          </button>
        </div>
      </div>
    </div>
  );
};
