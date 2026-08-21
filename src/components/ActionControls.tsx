import React, { useState } from 'react';
import { 
  Sword, 
  Sparkles, 
  Eye, 
  MessageSquare, 
  Compass, 
  Send, 
  Dices, 
  ShieldAlert,
  ChevronRight,
  Flame
} from 'lucide-react';
import { Choice, SkillRequirement, ClassSkill } from '../types';
import { getAttributeLabel } from '../utils/gameRules';
import { sound } from '../utils/audio';

interface ActionControlsProps {
  choices: Choice[];
  isLoading: boolean;
  onSelectChoice: (choice: Choice) => void;
  onSubmitCustomAction: (actionText: string) => void;
  skills?: ClassSkill[];
  inCombat?: boolean;
}

export const ActionControls: React.FC<ActionControlsProps> = ({
  choices,
  isLoading,
  onSelectChoice,
  onSubmitCustomAction,
  skills,
  inCombat
}) => {
  const [customInput, setCustomInput] = useState('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim() || isLoading) return;
    sound.playDecisionClick();
    onSubmitCustomAction(customInput.trim());
    setCustomInput('');
  };

  const getChoiceIcon = (type: string) => {
    switch (type) {
      case 'combat':
        return <Sword className="w-4 h-4 text-rose-400" />;
      case 'magic':
        return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'stealth':
        return <Eye className="w-4 h-4 text-emerald-400" />;
      case 'dialogue':
        return <MessageSquare className="w-4 h-4 text-sky-400" />;
      default:
        return <Compass className="w-4 h-4 text-amber-400" />;
    }
  };

  const getRiskBadge = (risk?: string) => {
    switch (risk) {
      case 'deadly':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950/80 text-purple-300 border border-purple-800">Mortal</span>;
      case 'high':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800">Alto Risco</span>;
      case 'moderate':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800">Moderado</span>;
      case 'safe':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800">Seguro</span>;
      default:
        return null;
    }
  };

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 sm:p-5 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5" />
          Decisões do Jogador
        </span>
        <span className="text-[11px] text-stone-400">
          Suas escolhas moldam a narrativa
        </span>
      </div>

      {/* Class Skills (Combat Only) */}
      {inCombat && skills && skills.length > 0 && (
        <div className="mb-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5 mb-2">
            <Sword className="w-3.5 h-3.5" />
            Habilidades de Classe
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {skills.map((skill) => (
              <button
                key={skill.id}
                disabled={isLoading}
                onClick={() => {
                  sound.playDecisionClick();
                  onSubmitCustomAction(`Uso a habilidade: ${skill.name} (Custo: ${skill.energyCost} Energia). ${skill.description}`);
                }}
                className="text-left p-2.5 sm:p-3 rounded-xl bg-rose-950/20 hover:bg-rose-900/30 border border-rose-900/40 hover:border-rose-500/50 transition-all duration-200 group flex items-start gap-2.5 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
              >
                <div className="p-1.5 rounded-lg bg-stone-900 border border-stone-800 shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-rose-400 group-hover:text-rose-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-rose-200 group-hover:text-white transition-colors flex items-center justify-between">
                    {skill.name}
                    <span className="text-[10px] bg-stone-950 px-1.5 py-0.5 rounded border border-stone-800 text-stone-300 ml-2">-{skill.energyCost} ENE</span>
                  </h4>
                  <p className="text-xs text-stone-400 leading-tight mt-1 line-clamp-2">
                    {skill.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Preset Choice Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
        {choices.map((choice, index) => {
          return (
            <button
              key={choice.id || index}
              disabled={isLoading}
              onClick={() => {
                sound.playDecisionClick();
                onSelectChoice(choice);
              }}
              className="text-left p-3 sm:p-3.5 rounded-xl bg-stone-950/80 hover:bg-stone-900 border border-stone-800 hover:border-amber-500/50 transition-all duration-200 group flex flex-col justify-between gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
            >
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-lg bg-stone-900 border border-stone-800 group-hover:border-amber-500/40 group-hover:bg-amber-950/30 transition-colors shrink-0 mt-0.5">
                  {getChoiceIcon(choice.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-stone-200 group-hover:text-amber-200 transition-colors leading-snug">
                    {choice.text}
                  </p>
                  {choice.consequenceHint && (
                    <p className="text-[11px] text-stone-400 mt-1 italic line-clamp-1">
                      {choice.consequenceHint}
                    </p>
                  )}
                </div>
              </div>

              {/* Badges footer: Risk + Skill requirement */}
              <div className="flex items-center justify-between pt-2 border-t border-stone-900/90 text-xs">
                <div className="flex items-center gap-1.5">
                  {getRiskBadge(choice.riskLevel)}
                  {choice.requiredSkill && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-stone-900 text-stone-300 border border-stone-800 flex items-center gap-1">
                      <Dices className="w-3 h-3 text-amber-400" />
                      {getAttributeLabel(choice.requiredSkill.attribute)} DC {choice.requiredSkill.dc}
                    </span>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-stone-600 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Freeform Custom Action Input */}
      <form onSubmit={handleCustomSubmit} className="relative">
        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-stone-950 border border-stone-800 focus-within:border-amber-500/50 focus-within:ring-1 focus-within:ring-amber-500/30 transition-all">
          <input
            id="custom-action-input"
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            disabled={isLoading}
            placeholder="Ou digite qualquer ação livre (ex: 'Tento persuadir o guarda fingindo ser nobre')..."
            className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-stone-100 placeholder-stone-500 focus:outline-none disabled:opacity-50 font-sans"
          />
          <button
            id="submit-action-btn"
            type="submit"
            disabled={!customInput.trim() || isLoading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs transition-all shadow-md disabled:opacity-40 disabled:pointer-events-none"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Executar</span>
          </button>
        </div>
      </form>
    </div>
  );
};
