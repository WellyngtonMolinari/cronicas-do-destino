import React from 'react';
import { X, Skull, ShieldAlert, Zap, BookOpen, AlertTriangle } from 'lucide-react';
import { Creature } from '../types';
import { sound } from '../utils/audio';

interface BestiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  bestiary: Creature[];
}

export const BestiaryModal: React.FC<BestiaryModalProps> = ({ isOpen, onClose, bestiary }) => {
  const [selectedCreature, setSelectedCreature] = React.useState<Creature | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    sound.playButtonClick();
    setSelectedCreature(null);
    onClose();
  };

  const handleSelect = (creature: Creature) => {
    sound.playButtonClick();
    setSelectedCreature(creature);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-stone-900 border-2 border-stone-700 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-stone-800 bg-stone-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-900/30 rounded-lg text-rose-500 border border-rose-500/20">
              <Skull className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-stone-200 font-serif">Bestiário</h2>
              <p className="text-xs text-stone-400">Criaturas catalogadas ({bestiary.length})</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-stone-400 hover:text-stone-200 hover:bg-stone-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* List */}
          <div className="w-1/3 border-r border-stone-800 overflow-y-auto bg-stone-900/50">
            {bestiary.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-6 text-center text-stone-500">
                <BookOpen className="w-12 h-12 mb-3 opacity-20" />
                <p className="text-sm">Nenhuma criatura catalogada ainda.</p>
                <p className="text-xs mt-1">Explore o mundo para encontrar novos perigos.</p>
              </div>
            ) : (
              <div className="p-3 flex flex-col gap-2">
                {bestiary.map(creature => (
                  <button
                    key={creature.id}
                    onClick={() => handleSelect(creature)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                      selectedCreature?.id === creature.id
                        ? 'bg-stone-800 border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                        : 'bg-stone-950/50 border-stone-800/80 hover:bg-stone-900 hover:border-stone-700'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${selectedCreature?.id === creature.id ? 'bg-rose-900/30 text-rose-400' : 'bg-stone-800 text-stone-400'}`}>
                      <Skull className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-stone-200">{creature.name}</h3>
                      <p className="text-[11px] text-stone-400 uppercase tracking-wider">{creature.type}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 overflow-y-auto bg-stone-950/30">
            {selectedCreature ? (
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-3xl font-black text-rose-500 font-serif tracking-wide">{selectedCreature.name}</h2>
                    <p className="text-sm font-semibold text-stone-400 uppercase tracking-widest mt-1">
                      {selectedCreature.type} • Encontros: {selectedCreature.encounters}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 border border-stone-700 rounded-full">
                    <AlertTriangle className={`w-4 h-4 ${
                      selectedCreature.threatLevel === 'Chefe' ? 'text-red-500' :
                      selectedCreature.threatLevel === 'Alta' ? 'text-orange-500' :
                      selectedCreature.threatLevel === 'Média' ? 'text-yellow-500' : 'text-green-500'
                    }`} />
                    <span className="text-xs font-bold text-stone-300">Ameaça {selectedCreature.threatLevel}</span>
                  </div>
                </div>

                <div className="prose prose-invert prose-stone max-w-none mb-8">
                  <p className="text-stone-300 italic text-lg leading-relaxed border-l-2 border-stone-700 pl-4 py-1">
                    "{selectedCreature.description}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-8">
                  {/* Vulnerabilities */}
                  <div className="bg-rose-950/20 border border-rose-900/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3 text-rose-400">
                      <Zap className="w-5 h-5" />
                      <h3 className="font-bold text-sm uppercase tracking-wider">Vulnerabilidades</h3>
                    </div>
                    {selectedCreature.vulnerabilities.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedCreature.vulnerabilities.map((vuln, i) => (
                          <span key={i} className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 rounded-md text-xs font-semibold text-rose-300">
                            {vuln}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-500 italic">Nenhuma fraqueza conhecida.</p>
                    )}
                  </div>

                  {/* Resistances */}
                  <div className="bg-stone-900/50 border border-stone-800 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3 text-stone-400">
                      <ShieldAlert className="w-5 h-5" />
                      <h3 className="font-bold text-sm uppercase tracking-wider">Resistências</h3>
                    </div>
                    {selectedCreature.resistances.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedCreature.resistances.map((res, i) => (
                          <span key={i} className="px-2.5 py-1 bg-stone-800 border border-stone-700 rounded-md text-xs font-semibold text-stone-300">
                            {res}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-500 italic">Nenhuma resistência especial.</p>
                    )}
                  </div>
                </div>

                {/* Lore */}
                <div className="bg-stone-900/30 border border-stone-800/60 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3 text-amber-500">
                    <BookOpen className="w-5 h-5" />
                    <h3 className="font-bold text-sm uppercase tracking-wider">Registros do Bestiário</h3>
                  </div>
                  <p className="text-sm text-stone-400 leading-relaxed whitespace-pre-wrap">
                    {selectedCreature.lore}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-stone-500">
                <Skull className="w-16 h-16 mb-4 opacity-10" />
                <p className="text-sm font-medium">Selecione uma criatura para ver os detalhes.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
