import React from 'react';
import { EnemyState } from '../types';
import { Swords, Skull, ShieldAlert } from 'lucide-react';

interface CombatHUDProps {
  enemies: EnemyState[];
}

export const CombatHUD: React.FC<CombatHUDProps> = ({ enemies }) => {
  if (!enemies || enemies.length === 0) return null;

  return (
    <div className="mb-4 p-4 bg-rose-950/20 border border-rose-900/50 rounded-2xl animate-fade-in shadow-[0_0_20px_rgba(225,29,72,0.1)]">
      <div className="flex items-center gap-2 mb-3 border-b border-rose-900/30 pb-2">
        <Swords className="w-5 h-5 text-rose-500 animate-pulse" />
        <h3 className="text-sm font-bold text-rose-200 tracking-widest uppercase">Em Combate</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {enemies.map((enemy) => {
          const hpPercent = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
          return (
            <div key={enemy.id} className="p-3 bg-stone-950/80 border border-rose-950 rounded-xl relative overflow-hidden group">
              <div className="flex items-start justify-between mb-2 relative z-10">
                <div className="min-w-0 pr-2">
                  <h4 className="text-xs sm:text-sm font-bold text-stone-100 truncate flex items-center gap-1.5">
                    {enemy.threatLevel === 'Chefe' && <Skull className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    {enemy.name}
                  </h4>
                  {enemy.statusEffects && enemy.statusEffects.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {enemy.statusEffects.map((effect, idx) => (
                        <span key={idx} className="text-[9px] px-1.5 py-0.5 bg-rose-950/60 text-rose-300 border border-rose-800 rounded font-medium">
                          {effect}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-mono font-bold text-rose-400">
                    {enemy.hp}/{enemy.maxHp}
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full bg-stone-900 rounded-full overflow-hidden relative z-10">
                <div
                  className="h-full bg-rose-600 transition-all duration-500 ease-out"
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
              
              {/* Background glow for bosses */}
              {enemy.threatLevel === 'Chefe' && (
                <div className="absolute inset-0 bg-gradient-to-tr from-rose-900/20 to-transparent pointer-events-none" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
