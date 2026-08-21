import React, { useState, useEffect, useRef } from 'react';
import { X, MessageSquare, Heart, ShieldAlert, Sparkles, Handshake, Shield, User, Skull } from 'lucide-react';
import { NPC, GameSession, Quest } from '../types';
import { sound } from '../utils/audio';

interface NpcDialogueModalProps {
  isOpen: boolean;
  onClose: () => void;
  npc: NPC;
  session: GameSession;
  onDialogueComplete: (updatedNpc: NPC, newQuest?: Quest) => void;
}

interface ChatMessage {
  speaker: string;
  text: string;
  isNpc: boolean;
}

export const NpcDialogueModal: React.FC<NpcDialogueModalProps> = ({
  isOpen,
  onClose,
  npc,
  session,
  onDialogueComplete
}) => {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [choices, setChoices] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentNpc, setCurrentNpc] = useState<NPC>(npc);
  const [pendingQuest, setPendingQuest] = useState<Quest | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setCurrentNpc(npc);
      setHistory([]);
      setPendingQuest(undefined);
      initiateDialogue();
    }
  }, [isOpen, npc.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isLoading]);

  const initiateDialogue = () => {
    sendDialogueRequest("Olá.");
  };

  const sendDialogueRequest = async (playerMessage: string) => {
    // Add player message
    if (playerMessage !== "Olá.") {
      sound.playButtonClick();
    }
    
    const newHistory = [...history, { speaker: session.character.name, text: playerMessage, isNpc: false }];
    setHistory(newHistory);
    setChoices([]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/rpg/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npc: currentNpc,
          playerMessage,
          history: newHistory.slice(-6), // Keep last 6 messages for context
          character: session.character,
          worldState: session.worldState
        })
      });
      
      const data = await res.json();
      
      // Update history with NPC response
      setHistory(prev => [...prev, { speaker: currentNpc.name, text: data.npcResponse, isNpc: true }]);
      setChoices(data.choices || ["Sair"]);
      
      // Update NPC attitude/affinity
      const updatedAffinity = Math.max(0, Math.min(100, (currentNpc.affinity || 50) + (data.affinityDelta || 0)));
      setCurrentNpc(prev => ({
        ...prev,
        affinity: updatedAffinity,
        attitude: data.newAttitude || prev.attitude
      }));

      if (data.newQuest) {
        setPendingQuest({
          id: `quest_${Date.now()}`,
          title: data.newQuest.title,
          description: data.newQuest.description,
          status: 'active'
        });
      }

    } catch (err) {
      console.error(err);
      setHistory(prev => [...prev, { speaker: currentNpc.name, text: "O silêncio toma conta do ambiente...", isNpc: true }]);
      setChoices(["Sair"]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const handleClose = () => {
    sound.playButtonClick();
    onDialogueComplete(currentNpc, pendingQuest);
    onClose();
  };

  const getAttitudeColor = (attitude: string) => {
    switch(attitude) {
      case 'allied': return 'text-cyan-400 bg-cyan-950/30 border-cyan-800';
      case 'friendly': return 'text-emerald-400 bg-emerald-950/30 border-emerald-800';
      case 'neutral': return 'text-stone-300 bg-stone-900 border-stone-700';
      case 'wary': return 'text-amber-400 bg-amber-950/30 border-amber-800';
      case 'hostile': return 'text-rose-500 bg-rose-950/30 border-rose-800';
      default: return 'text-stone-300 bg-stone-900 border-stone-700';
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-4xl h-[85vh] sm:h-[80vh] bg-stone-950 border border-stone-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-stone-800 bg-stone-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-stone-900 border border-stone-700">
              <MessageSquare className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-stone-100 flex items-center gap-2">
                {currentNpc.name}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] uppercase tracking-wider text-amber-500/80 font-bold">{currentNpc.role}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase font-bold ${getAttitudeColor(currentNpc.attitude)}`}>
                  {currentNpc.attitude}
                </span>
                <span className="text-[10px] text-stone-500">
                  Afinidade: {currentNpc.affinity !== undefined ? currentNpc.affinity : 50}/100
                </span>
              </div>
            </div>
          </div>
          <button onClick={handleClose} className="p-2 rounded-lg text-stone-500 hover:bg-stone-800 hover:text-stone-300 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-stone-950/80">
          {history.map((msg, idx) => {
            // Hide the initial hidden greeting if it's the first message and from player
            if (idx === 0 && !msg.isNpc && msg.text === "Olá.") return null;

            return (
              <div key={idx} className={`flex items-start gap-3 ${msg.isNpc ? '' : 'flex-row-reverse'}`}>
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                  msg.isNpc ? 'bg-stone-900 border-stone-700' : 'bg-amber-950/50 border-amber-700/50'
                }`}>
                  {msg.isNpc ? <User className="w-5 h-5 text-stone-400" /> : <Shield className="w-5 h-5 text-amber-400" />}
                </div>
                
                {/* Message Bubble */}
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.isNpc 
                    ? 'bg-stone-900/80 border border-stone-800 text-stone-200' 
                    : 'bg-amber-950/30 border border-amber-900/50 text-amber-100/90'
                }`}>
                  <p className="text-xs sm:text-sm font-serif leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            );
          })}
          
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border bg-stone-900 border-stone-700">
                <User className="w-5 h-5 text-stone-500" />
              </div>
              <div className="max-w-[80%] rounded-2xl p-4 bg-stone-900/50 border border-stone-800/50 text-stone-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-stone-600 animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-stone-600 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-2 h-2 rounded-full bg-stone-600 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Pending Quest Indicator */}
        {pendingQuest && !isLoading && (
          <div className="mx-4 mb-2 p-3 rounded-lg border border-cyan-800 bg-cyan-950/20 flex items-center gap-3 animate-fade-in">
            <Sparkles className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <p className="text-[11px] font-bold text-cyan-500 uppercase tracking-wider">Nova Missão Oferecida</p>
              <p className="text-sm text-cyan-100">{pendingQuest.title}</p>
            </div>
          </div>
        )}

        {/* Choices Area */}
        <div className="p-4 bg-stone-900 border-t border-stone-800 shrink-0">
          {!isLoading && choices.length > 0 ? (
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest mb-1 ml-1">O que você dirá?</span>
              {choices.map((choice, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (choice === "Sair" || choice === "Adeus.") handleClose();
                    else sendDialogueRequest(choice);
                  }}
                  className="w-full text-left p-3 rounded-xl border border-stone-700 bg-stone-950/50 hover:bg-stone-800 hover:border-amber-500/50 text-stone-300 hover:text-amber-100 transition-all text-sm flex items-center gap-3 group"
                >
                  <MessageSquare className="w-4 h-4 text-stone-600 group-hover:text-amber-500 shrink-0" />
                  <span>{choice}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="h-12 flex items-center justify-center text-stone-600 text-xs italic">
              Aguardando resposta...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
