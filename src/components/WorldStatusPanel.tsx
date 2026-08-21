import React, { useState } from 'react';
import { 
  X, 
  Compass, 
  Users, 
  Scroll, 
  History, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Flame, 
  Sparkles,
  ShieldAlert,
  Award,
  MessageSquare
} from 'lucide-react';
import { Faction, Quest, NPC, WorldState } from '../types';
import { sound } from '../utils/audio';

interface WorldStatusPanelProps {
  isOpen: boolean;
  onClose: () => void;
  worldState: WorldState;
  quests: Quest[];
  npcs: NPC[];
  onTalkToNpc?: (npc: NPC) => void;
}

export const WorldStatusPanel: React.FC<WorldStatusPanelProps> = ({
  isOpen,
  onClose,
  worldState,
  quests,
  npcs,
  onTalkToNpc
}) => {
  const [activeTab, setActiveTab] = useState<'quests' | 'factions' | 'npcs' | 'timeline'>('quests');

  if (!isOpen) return null;

  const getAttitudeBadge = (attitude: string) => {
    switch (attitude) {
      case 'allied':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">Aliado Leal</span>;
      case 'friendly':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-950 text-teal-300 border border-teal-800">Amigável</span>;
      case 'wary':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">Desconfiado</span>;
      case 'hostile':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">Hostil</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-stone-300 border border-stone-700">Neutro</span>;
    }
  };

  const getReputationColor = (rep: number) => {
    if (rep >= 30) return 'text-emerald-400 bg-emerald-500';
    if (rep >= 0) return 'text-teal-400 bg-teal-500';
    if (rep >= -30) return 'text-amber-400 bg-amber-500';
    return 'text-rose-400 bg-rose-500';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl bg-stone-900 border border-stone-800 rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-100">
                Diário da Crônica & Estado do Mundo
              </h3>
              <p className="text-xs text-stone-400">
                Tensão Global: <span className="font-semibold text-amber-400">{worldState.tensionLevel}/10</span> • Local: <span className="text-stone-300">{worldState.location}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => { sound.playButtonClick(); onClose(); }}
            className="p-1.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-400 hover:text-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 my-3 p-1 rounded-xl bg-stone-950 border border-stone-800">
          <button
            onClick={() => { sound.playButtonClick(); setActiveTab('quests'); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'quests'
                ? 'bg-amber-600 text-stone-950 shadow-md'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Scroll className="w-3.5 h-3.5" />
            <span>Missões ({quests.filter(q => q.status === 'active').length})</span>
          </button>

          <button
            onClick={() => { sound.playButtonClick(); setActiveTab('factions'); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'factions'
                ? 'bg-amber-600 text-stone-950 shadow-md'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Facções ({worldState.factions.length})</span>
          </button>

          <button
            onClick={() => { sound.playButtonClick(); setActiveTab('npcs'); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'npcs'
                ? 'bg-amber-600 text-stone-950 shadow-md'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>NPCs ({npcs.length})</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3">
          {/* QUESTS TAB */}
          {activeTab === 'quests' && (
            <div className="space-y-3">
              {quests.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-stone-950 border border-stone-800 text-stone-500 text-xs italic">
                  Nenhuma missão registrada até o momento.
                </div>
              ) : (
                quests.map((quest) => (
                  <div
                    key={quest.id}
                    className={`p-3.5 rounded-xl border ${
                      quest.status === 'completed'
                        ? 'bg-emerald-950/20 border-emerald-800/40'
                        : quest.status === 'failed'
                        ? 'bg-rose-950/20 border-rose-800/40'
                        : 'bg-stone-950/80 border-stone-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {quest.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : quest.status === 'failed' ? (
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                        )}
                        <h4 className="text-xs sm:text-sm font-bold text-stone-100">
                          {quest.title}
                        </h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        quest.status === 'completed'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : quest.status === 'failed'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {quest.status === 'completed' ? 'Concluída' : quest.status === 'failed' ? 'Falhou' : 'Em Andamento'}
                      </span>
                    </div>

                    <p className="text-xs text-stone-300 mt-2 font-serif leading-relaxed">
                      {quest.description}
                    </p>

                    {quest.reward && (
                      <div className="mt-2.5 pt-2 border-t border-stone-900 flex items-center gap-1.5 text-xs text-amber-400">
                        <Award className="w-3.5 h-3.5" />
                        <span>Recompensa: {quest.reward}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* FACTIONS TAB */}
          {activeTab === 'factions' && (
            <div className="space-y-3">
              {worldState.factions.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-stone-950 border border-stone-800 text-stone-500 text-xs italic">
                  Nenhuma facção descoberta ainda.
                </div>
              ) : (
                worldState.factions.map((faction, idx) => {
                  const repNormalized = Math.max(0, Math.min(100, (faction.reputation + 100) / 2));
                  return (
                    <div key={idx} className="p-3.5 rounded-xl bg-stone-950/80 border border-stone-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs sm:text-sm font-bold text-stone-100">
                          {faction.name}
                        </h4>
                        <span className={`text-xs font-mono font-bold ${faction.reputation >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {faction.reputation > 0 ? `+${faction.reputation}` : faction.reputation} Reputação
                        </span>
                      </div>

                      <p className="text-xs text-stone-400 font-serif leading-relaxed">
                        {faction.description}
                      </p>

                      {/* Reputation Bar (-100 to +100) */}
                      <div className="h-1.5 w-full bg-stone-900 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${getReputationColor(faction.reputation)}`}
                          style={{ width: `${repNormalized}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* NPCS TAB */}
          {activeTab === 'npcs' && (
            <div className="space-y-3">
              {npcs.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-stone-950 border border-stone-800 text-stone-500 text-xs italic">
                  Nenhum personagem marcante encontrado ainda.
                </div>
              ) : (
                npcs.map((npc) => (
                  <div key={npc.id} className="p-3.5 rounded-xl bg-stone-950/80 border border-stone-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-stone-100">
                          {npc.name}
                        </h4>
                        <p className="text-[11px] text-amber-400/90 font-medium">{npc.role}</p>
                      </div>
                      {getAttitudeBadge(npc.attitude)}
                    </div>
                    <p className="text-xs text-stone-300 italic font-serif mt-1">
                      "{npc.note}"
                    </p>
                    {onTalkToNpc && (
                      <button
                        onClick={() => {
                          
                          sound.playButtonClick();
                          onTalkToNpc(npc);
                        }}
                        className="mt-2 w-full py-1.5 rounded bg-stone-900 hover:bg-amber-900/50 border border-stone-700 hover:border-amber-700 text-[11px] font-bold text-stone-400 hover:text-amber-400 transition-colors uppercase tracking-widest flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Conversar
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
