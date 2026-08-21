import React from 'react';
import { X, Code, PenTool, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreditsModal: React.FC<CreditsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-xl p-6 shadow-2xl relative flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-stone-100 font-serif">Créditos</h2>
          </div>
          <button onClick={() => { sound.playButtonClick(); onClose(); }} className="text-stone-500 hover:text-stone-300 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-8 p-4 text-center">
          <div>
            <h3 className="text-xl font-black text-amber-500 font-serif mb-2">Crônicas do Destino</h3>
            <p className="text-xs text-stone-400 tracking-widest uppercase">RPG Narrativo IA</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-stone-950 rounded-lg border border-stone-800">
              <div className="flex justify-center mb-2">
                <Code className="w-5 h-5 text-stone-500" />
              </div>
              <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">Desenvolvimento Base</h4>
              <p className="text-sm text-stone-200">Criado utilizando o poder do Google AI Studio Build</p>
            </div>

            <div className="p-4 bg-stone-950 rounded-lg border border-stone-800">
              <div className="flex justify-center mb-2">
                <PenTool className="w-5 h-5 text-stone-500" />
              </div>
              <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">Design e Direção de Arte</h4>
              <p className="text-sm text-stone-200">Gerado dinamicamente com Tailwind CSS, UI responsiva com ícones Lucide.</p>
            </div>

            <div className="p-4 bg-stone-950 rounded-lg border border-stone-800">
              <div className="flex justify-center mb-2">
                <Sparkles className="w-5 h-5 text-stone-500" />
              </div>
              <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">Mestre do Jogo (IA)</h4>
              <p className="text-sm text-stone-200">Narrativas impulsionadas pela API do Gemini, tecendo o mundo com escolhas do jogador e atributos lógicos.</p>
            </div>
          </div>

          <div className="pt-8 pb-4">
            <p className="text-[10px] uppercase text-stone-500 tracking-widest">Obrigado por jogar!</p>
          </div>
        </div>
      </div>
    </div>
  );
};
