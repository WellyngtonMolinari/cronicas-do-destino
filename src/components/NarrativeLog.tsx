import React, { useRef, useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import { 
  Volume2, 
  VolumeX, 
  MapPin, 
  Sun, 
  Moon, 
  CloudRain, 
  Wind, 
  Dices, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Sparkles,
  Bookmark,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { NarrativeTurn, DiceRollResult } from '../types';
import { SpeechNarrator, getAttributeLabel, formatModifier } from '../utils/gameRules';
import { sound } from '../utils/audio';


const TypewriterMarkdown: React.FC<{ text: string; speed?: number; onComplete?: () => void; isActive: boolean; containerRef?: React.RefObject<HTMLDivElement> }> = ({ text, speed = 30, onComplete, isActive, containerRef }) => {
  const [displayed, setDisplayed] = useState(isActive ? '' : text);
  
  useEffect(() => {
    if (!isActive) {
      setDisplayed(text);
      return;
    }
    
    let index = 0;
    setDisplayed('');
    
    const timer = setInterval(() => {
      index += 1;
      if (index > text.length) index = text.length;
      
      setDisplayed(text.slice(0, index));
      
      if (containerRef?.current) {
         containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
      
      if (index >= text.length) {
        clearInterval(timer);
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 300);
      }
    }, speed);
    
    return () => clearInterval(timer);
  }, [text, isActive]);

  return <Markdown>{displayed}</Markdown>;
};

interface NarrativeLogProps {
  turnHistory: NarrativeTurn[];
  isLoading: boolean;
  isTyping?: boolean;
  onTypingComplete?: () => void;
}

export const NarrativeLog: React.FC<NarrativeLogProps> = ({
  isTyping,
  onTypingComplete,
  turnHistory,
  isLoading
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);
  const [effectClass, setEffectClass] = useState<string>('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turnHistory, isLoading]);

  useEffect(() => {
    if (turnHistory.length === 0) return;
    const latestTurn = turnHistory[turnHistory.length - 1];
    
    // Detect if we need visual effects for the latest turn
    const tookDamage = (latestTurn.hpDelta || 0) < 0;
    const isCriticalFail = latestTurn.diceRollResult?.critical && !latestTurn.diceRollResult?.success;
    const isCombat = latestTurn.choices?.some(c => c.type === 'combat') || 
                     latestTurn.diceRollResult?.attribute === 'strength' ||
                     latestTurn.diceRollResult?.attribute === 'agility';

    let effect = '';
    if (tookDamage || isCriticalFail) {
      effect = 'damage';
    } else if (isCombat) {
      effect = 'combat';
    }

    if (effect) {
      setEffectClass('');
      requestAnimationFrame(() => {
        setEffectClass(effect);
      });
      const timer = setTimeout(() => setEffectClass(''), 600);
      return () => clearTimeout(timer);
    }
  }, [turnHistory]);

  const handleToggleSpeech = (turn: NarrativeTurn) => {
    if (speakingTurnId === turn.id) {
      SpeechNarrator.stop();
      setSpeakingTurnId(null);
    } else {
      sound.playButtonClick();
      setSpeakingTurnId(turn.id);
      SpeechNarrator.speak(turn.narration, () => {
        setSpeakingTurnId(null);
      });
    }
  };

  const getWeatherIcon = (weather?: string) => {
    if (!weather) return <Wind className="w-3.5 h-3.5 text-stone-400" />;
    const w = weather.toLowerCase();
    if (w.includes('chuva') || w.includes('tempestade') || w.includes('ácid')) {
      return <CloudRain className="w-3.5 h-3.5 text-sky-400" />;
    }
    if (w.includes('sol') || w.includes('alvorada') || w.includes('dia')) {
      return <Sun className="w-3.5 h-3.5 text-amber-400" />;
    }
    return <Moon className="w-3.5 h-3.5 text-indigo-400" />;
  };

  return (
    <div className={`relative flex-1 flex flex-col min-h-0 bg-stone-950/60 border border-stone-800/80 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md ${effectClass === 'damage' ? 'animate-shake' : ''}`}>
      {/* Effect Overlays */}
      {effectClass === 'damage' && (
        <div className="absolute inset-0 z-50 pointer-events-none bg-red-600/30 animate-flash shadow-[inset_0_0_100px_rgba(220,38,38,0.5)] mix-blend-overlay" />
      )}
      {effectClass === 'combat' && (
        <div className="absolute inset-0 z-50 pointer-events-none bg-amber-500/20 animate-combat shadow-[inset_0_0_100px_rgba(245,158,11,0.3)] mix-blend-overlay" />
      )}

      {/* Narrative Scrollable Container */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 scrollbar-thin scrollbar-thumb-stone-800 scrollbar-track-stone-950">
        {turnHistory.map((turn, index) => {
          const isLatest = index === turnHistory.length - 1;
          const isSpeaking = speakingTurnId === turn.id;

          return (
            <article 
              key={turn.id}
              className={`relative rounded-xl border transition-all duration-300 ${
                isLatest
                  ? 'bg-stone-900/90 border-amber-500/40 p-5 sm:p-6 shadow-xl shadow-amber-950/20 ring-1 ring-amber-500/20'
                  : 'bg-stone-900/40 border-stone-800/70 p-4 sm:p-5'
              }`}
            >
              {/* Turn Header Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-stone-800/80">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-stone-950 border border-stone-800 text-[11px] font-mono font-bold text-amber-400">
                    Capítulo {turn.turnNumber}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-stone-300">
                    <MapPin className="w-3.5 h-3.5 text-amber-500" />
                    <span className="font-medium">{turn.location}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {turn.timeOfDay && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-stone-950/80 text-stone-400 border border-stone-800/60">
                      {turn.timeOfDay}
                    </span>
                  )}
                  {turn.weather && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-stone-950/80 text-stone-400 border border-stone-800/60 flex items-center gap-1">
                      {getWeatherIcon(turn.weather)}
                      <span>{turn.weather}</span>
                    </span>
                  )}

                  {/* Read Aloud Button */}
                  <button
                    onClick={() => handleToggleSpeech(turn)}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      isSpeaking
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                    }`}
                    title={isSpeaking ? 'Pausar leitura' : 'Ouvir narração com voz do Mestre'}
                  >
                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Player Previous Action & Dice Check Banner */}
              {turn.playerAction && (
                <div className="mb-4 p-3 rounded-lg bg-stone-950/70 border border-stone-800 flex flex-col gap-2">
                  <div className="flex items-start gap-2 text-xs text-stone-300">
                    <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-amber-400">Sua Ação: </span>
                      <span className="italic text-stone-200">"{turn.playerAction}"</span>
                    </div>
                  </div>

                  {/* Dice Roll Result if skill was checked */}
                  {turn.diceRollResult && (
                    <div className="flex items-center gap-2 text-xs pl-6">
                      <Dices className="w-3.5 h-3.5 text-stone-400" />
                      <span className="text-stone-400">
                        Teste de {getAttributeLabel(turn.diceRollResult.attribute)}:
                      </span>
                      <span className="font-mono font-bold text-stone-200">
                        d20 ({turn.diceRollResult.roll}) {formatModifier(turn.diceRollResult.modifier)} = {turn.diceRollResult.total}
                      </span>
                      <span className="text-stone-500">(DC {turn.diceRollResult.dc})</span>

                      {turn.diceRollResult.critical ? (
                        <span className={`px-2 py-0.2 rounded text-[10px] font-extrabold tracking-wider ${
                          turn.diceRollResult.roll === 20
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-red-950 text-red-400 border border-red-800'
                        }`}>
                          {turn.diceRollResult.roll === 20 ? '★ SUCESSO CRÍTICO!' : '☠ FALHA CRÍTICA!'}
                        </span>
                      ) : (
                        <span className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                          turn.diceRollResult.success
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                            : 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                        }`}>
                          {turn.diceRollResult.success ? '✓ Sucesso' : '✗ Falha'}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Main Narrative Text in Markdown */}
              <div className="prose prose-invert max-w-none text-stone-200 text-sm sm:text-base leading-relaxed tracking-wide space-y-3 font-serif">
                
                {isLatest && isTyping ? (
                  <TypewriterMarkdown 
                    text={turn.narration} 
                    isActive={true} 
                    onComplete={onTypingComplete}
                    containerRef={scrollContainerRef}
                  />
                ) : (
                  <Markdown>{turn.narration}</Markdown>
                )}

              </div>

              {/* World Consequences & Stat Deltas */}
              {(!isLatest || !isTyping) && (turn.impactSummary && turn.impactSummary.length > 0 || turn.hpDelta || turn.goldDelta || turn.xpGained) && (
                <div className="mt-4 pt-3 border-t border-stone-800/70 flex flex-wrap items-center gap-2 text-xs">
                  {turn.impactSummary?.map((impact, i) => (
                    <div 
                      key={i}
                      className="px-2.5 py-1 rounded-md bg-stone-950/90 border border-stone-800 text-stone-300 flex items-center gap-1.5 text-[11px]"
                    >
                      <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                      <span>{impact}</span>
                    </div>
                  ))}

                  {turn.hpDelta !== 0 && turn.hpDelta !== undefined && (
                    <span className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                      turn.hpDelta > 0 ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800' : 'bg-red-950/80 text-red-300 border border-red-800'
                    }`}>
                      {turn.hpDelta > 0 ? `+${turn.hpDelta} Vida` : `${turn.hpDelta} Vida`}
                    </span>
                  )}

                  {turn.goldDelta !== 0 && turn.goldDelta !== undefined && (
                    <span className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                      turn.goldDelta > 0 ? 'bg-amber-950/80 text-amber-300 border border-amber-800' : 'bg-stone-900 text-stone-400'
                    }`}>
                      {turn.goldDelta > 0 ? `+${turn.goldDelta} Ouro` : `${turn.goldDelta} Ouro`}
                    </span>
                  )}

                  {turn.xpGained && turn.xpGained > 0 && (
                    <span className="px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-800 font-mono font-bold text-[11px]">
                      +{turn.xpGained} XP
                    </span>
                  )}
                </div>
              )}
            </article>
          );
        })}

        {/* Loading Spinner when AI Game Master is writing */}
        {isLoading && (
          <div className="p-6 rounded-xl bg-stone-900/80 border border-amber-500/30 flex items-center justify-center gap-3 text-amber-300 animate-pulse">
            <Sparkles className="w-5 h-5 animate-spin" />
            <span className="text-sm font-serif italic">
              O Mestre de Jogo está moldando as consequências de sua decisão e o destino do mundo...
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
