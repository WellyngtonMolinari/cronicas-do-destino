import React from 'react';
import { 
  Heart, 
  Zap, 
  Coins, 
  Shield, 
  Sparkles, 
  Crosshair, 
  Brain, 
  Flame, 
  Smile, 
  Activity,
  Award,
  ChevronUp,
  Plus
} from 'lucide-react';
import { Character, AttributeName } from '../types';
import { getAttributeModifier, formatModifier } from '../utils/gameRules';
import { sound } from '../utils/audio';

interface CharacterSheetProps {
  character: Character;
  onOpenInventory: () => void;
  onUpgradeAttribute?: (attr: AttributeName) => void;
}

export const CharacterSheet: React.FC<CharacterSheetProps> = ({
  character,
  onOpenInventory,
  onUpgradeAttribute
}) => {
  const hpPercent = Math.max(0, Math.min(100, (character.hp / character.maxHp) * 100));
  const energyPercent = Math.max(0, Math.min(100, (character.energy / character.maxEnergy) * 100));
  const xpPercent = Math.max(0, Math.min(100, (character.xp / character.maxXp) * 100));
  const isHpCritical = hpPercent <= 30;
  const hasAvailablePoints = character.availableAttributePoints > 0;

  const attributesList: { key: AttributeName; label: string; short: string; icon: any; color: string }[] = [
    { key: 'strength', label: 'Força', short: 'FOR', icon: Flame, color: 'text-orange-400' },
    { key: 'agility', label: 'Agilidade', short: 'AGI', icon: Crosshair, color: 'text-emerald-400' },
    { key: 'intelligence', label: 'Inteligência', short: 'INT', icon: Brain, color: 'text-cyan-400' },
    { key: 'charisma', label: 'Carisma', short: 'CAR', icon: Smile, color: 'text-purple-400' },
    { key: 'constitution', label: 'Vigor', short: 'VIG', icon: Shield, color: 'text-amber-400' },
  ];

  return (
    <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-4 shadow-xl backdrop-blur-md">
      {/* Header Info */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-950/60 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-inner">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-stone-100 tracking-wide">
                {character.name}
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                Nível {character.level}
              </span>
            </div>
            <p className="text-xs text-stone-400">{character.archetype}</p>
          </div>
        </div>

        {/* Gold Counter */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-800 text-amber-400 font-mono text-sm font-semibold shadow-inner">
          <Coins className="w-4 h-4 text-amber-400" />
          <span>{character.gold}</span>
        </div>
      </div>

      {/* Primary Bars: HP, Energy, XP */}
      <div className="mt-3.5 space-y-2.5">
        {/* Health Bar */}
        <div>
          <div className="flex justify-between text-xs font-medium mb-1">
            <span className="flex items-center gap-1 text-red-400">
              <Heart className={`w-3.5 h-3.5 ${isHpCritical ? 'animate-bounce text-red-500' : ''}`} />
              Vida
            </span>
            <span className="font-mono text-stone-300">
              {character.hp} / {character.maxHp}
            </span>
          </div>
          <div className="h-2.5 w-full bg-stone-950 rounded-full overflow-hidden p-0.5 border border-stone-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isHpCritical
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 animate-pulse'
                  : 'bg-gradient-to-r from-red-700 via-rose-600 to-red-500'
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>

        {/* Energy Bar */}
        <div>
          <div className="flex justify-between text-xs font-medium mb-1">
            <span className="flex items-center gap-1 text-cyan-400">
              <Zap className="w-3.5 h-3.5" />
              Energia / Mana
            </span>
            <span className="font-mono text-stone-300">
              {character.energy} / {character.maxEnergy}
            </span>
          </div>
          <div className="h-2.5 w-full bg-stone-950 rounded-full overflow-hidden p-0.5 border border-stone-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-700 via-sky-600 to-cyan-400 transition-all duration-500"
              style={{ width: `${energyPercent}%` }}
            />
          </div>
        </div>

        {/* XP Progress Bar */}
        <div>
          <div className="flex justify-between text-[11px] text-stone-400 mb-1">
            <span className="flex items-center gap-1 text-purple-400">
              <Award className="w-3 h-3" />
              Progresso do Nível
            </span>
            <span className="font-mono">
              {character.xp} / {character.maxXp} XP ({Math.round(xpPercent)}%)
            </span>
          </div>
          <div className="h-1.5 w-full bg-stone-950 rounded-full overflow-hidden border border-stone-850">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-700 to-indigo-500 transition-all duration-500"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 5 Core RPG Attributes */}
      <div className="mt-4 pt-3 border-t border-stone-800/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            Atributos & Modificadores
          </span>
          {hasAvailablePoints && (
            <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 animate-pulse">
              {character.availableAttributePoints} Ponto(s) Disponível(is)
            </span>
          )}
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {attributesList.map(({ key, label, short, icon: Icon, color }) => {
            const score = character.attributes[key] || 10;
            const mod = getAttributeModifier(score);
            return (
              <div
                key={key}
                className={`flex flex-col items-center justify-center p-1.5 rounded-lg bg-stone-950/80 border ${hasAvailablePoints ? 'border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]' : 'border-stone-800/80 hover:border-stone-700'} transition-colors group relative`}
                title={`${label}: ${score} (Modificador ${formatModifier(mod)})`}
              >
                <span className={`text-[10px] font-bold ${color}`}>{short}</span>
                <span className="text-sm font-extrabold text-stone-100 font-mono my-0.5">{score}</span>
                
                {/* Visual Attribute Bar */}
                <div className="w-full h-1 mt-1.5 bg-stone-900 rounded-full overflow-hidden border border-stone-800">
                  <div className="h-full bg-stone-400" style={{ width: `${Math.min((score / 20) * 100, 100)}%` }} />
                </div>
                {hasAvailablePoints && onUpgradeAttribute && (
                  <button
                    onClick={() => {
                      sound.playButtonClick();
                      onUpgradeAttribute(key);
                    }}
                    className="absolute -top-1.5 -right-1.5 bg-amber-500 hover:bg-amber-400 text-amber-950 rounded-full w-5 h-5 flex items-center justify-center shadow-lg transform transition-transform hover:scale-110 z-10"
                    title={`Aumentar ${label}`}
                  >
                    <Plus className="w-3 h-3 stroke-[3]" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Status Effects */}
      {character.statusEffects && character.statusEffects.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-stone-800/80">
          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block mb-1.5">
            Efeitos Ativos
          </span>
          <div className="flex flex-wrap gap-1.5">
            {character.statusEffects.map((effect) => (
              <div
                key={effect.id}
                className={`text-[11px] px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                  effect.type === 'buff'
                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/50'
                    : 'bg-rose-950/40 text-rose-300 border-rose-800/50'
                }`}
                title={effect.description}
              >
                <Activity className="w-3 h-3" />
                <span>{effect.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
