import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Dices, CheckCircle, XCircle, Sparkles, Flame, ShieldAlert, ArrowRight } from 'lucide-react';
import { AttributeName, AttributeScores, DiceRollResult, SkillRequirement } from '../types';
import { getAttributeLabel, getAttributeModifier, formatModifier, rollD20Check } from '../utils/gameRules';
import { sound } from '../utils/audio';

interface DiceRollModalProps {
  isOpen: boolean;
  actionText: string;
  skillRequirement: SkillRequirement;
  attributes: AttributeScores;
  onComplete: (result: DiceRollResult) => void;
}

export const DiceRollModal: React.FC<DiceRollModalProps> = ({
  isOpen,
  actionText,
  skillRequirement,
  attributes,
  onComplete
}) => {
  const [isRolling, setIsRolling] = useState(false);
  const [displayNumber, setDisplayNumber] = useState(20);
  const [result, setResult] = useState<DiceRollResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setDisplayNumber(20);
      setIsRolling(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRoll = () => {
    if (isRolling) return;
    setIsRolling(true);
    sound.playDiceRoll();

    // Tumbling animation
    let count = 0;
    const interval = setInterval(() => {
      setDisplayNumber(Math.floor(Math.random() * 20) + 1);
      count++;
      if (count >= 16) {
        clearInterval(interval);
        const finalResult = rollD20Check(
          skillRequirement.attribute,
          attributes,
          skillRequirement.dc
        );
        setDisplayNumber(finalResult.roll);
        setResult(finalResult);
        setIsRolling(false);

        if (finalResult.roll === 20) {
          sound.playCriticalSuccess();
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch {}
        } else if (finalResult.roll === 1) {
          sound.playCriticalFail();
        } else if (finalResult.success) {
          sound.playLevelUp();
        } else {
          sound.playCriticalFail();
        }
      }
    }, 60);
  };

  const handleProceed = () => {
    if (!result) return;
    sound.playButtonClick();
    onComplete(result);
  };

  const modifier = getAttributeModifier(attributes[skillRequirement.attribute] || 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden text-center">
        {/* Glow backdrop */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-center gap-2 mb-2 text-amber-400 font-semibold text-xs uppercase tracking-wider">
          <Dices className="w-4 h-4" />
          <span>Teste de Perícia Requerido</span>
        </div>

        <h3 className="text-base font-bold text-stone-100 mb-1">
          {getAttributeLabel(skillRequirement.attribute)} (DC {skillRequirement.dc})
        </h3>
        <p className="text-xs text-stone-400 italic mb-6 px-4">
          "{actionText}"
        </p>

        {/* 3D-styled animated D20 Dice Box */}
        <div className="my-6 flex flex-col items-center justify-center">
          <div className={`w-28 h-28 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-900 p-1 flex items-center justify-center shadow-2xl border-2 border-amber-300/40 relative transition-transform duration-300 ${
            isRolling ? 'scale-105 rotate-12 animate-pulse' : 'hover:scale-105'
          }`}>
            <div className="w-full h-full rounded-xl bg-stone-950/80 flex flex-col items-center justify-center shadow-inner">
              <span className={`font-mono text-4xl font-black ${
                result?.roll === 20 ? 'text-amber-300 animate-bounce' : result?.roll === 1 ? 'text-red-400' : 'text-stone-100'
              }`}>
                {displayNumber}
              </span>
              <span className="text-[10px] text-amber-500/80 font-mono uppercase font-bold tracking-widest mt-0.5">
                d20
              </span>
            </div>
          </div>

          {/* Modifier & DC summary */}
          <div className="mt-4 flex items-center gap-2 text-xs text-stone-300 font-mono bg-stone-950/80 px-3 py-1.5 rounded-lg border border-stone-800">
            <span>Rolagem ({displayNumber})</span>
            <span>+</span>
            <span className="text-amber-400">Mod ({formatModifier(modifier)})</span>
            <span>=</span>
            <span className="font-bold text-white text-sm">
              {displayNumber + modifier}
            </span>
            <span className="text-stone-500">| DC {skillRequirement.dc}</span>
          </div>
        </div>

        {/* Outcome Banner */}
        {result && (
          <div className={`p-3 rounded-xl mb-6 border animate-fade-in ${
            result.critical && result.roll === 20
              ? 'bg-amber-950/50 border-amber-500/50 text-amber-200'
              : result.critical && result.roll === 1
              ? 'bg-red-950/50 border-red-500/50 text-red-200'
              : result.success
              ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/50 text-rose-200'
          }`}>
            <div className="flex items-center justify-center gap-2 font-bold text-sm">
              {result.success ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <XCircle className="w-5 h-5 text-rose-400" />}
              <span>
                {result.critical
                  ? result.roll === 20
                    ? '★ SUCESSO CRÍTICO ABSOLUTO!'
                    : '☠ FALHA CRÍTICA CATASTRÓFICA!'
                  : result.success
                  ? 'SUCESSO NO TESTE!'
                  : 'FALHA NO TESTE!'}
              </span>
            </div>
            <p className="text-xs mt-1 text-stone-300">
              {result.success
                ? 'Sua destreza permitiu superar as adversidades!'
                : 'As circunstâncias se voltaram contra você...'}
            </p>
          </div>
        )}

        {/* Action Button */}
        {!result ? (
          <button
            id="roll-dice-btn"
            disabled={isRolling}
            onClick={handleRoll}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold text-sm transition-all shadow-lg shadow-amber-950/50 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Dices className="w-4 h-4" />
            <span>{isRolling ? 'Rolando o D20...' : 'Rolar Dado d20'}</span>
          </button>
        ) : (
          <button
            id="proceed-dice-btn"
            onClick={handleProceed}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-stone-950 font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2"
          >
            <span>Ver Consequência no Mundo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
