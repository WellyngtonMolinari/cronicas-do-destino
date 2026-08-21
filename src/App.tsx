/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CharacterSheet } from './components/CharacterSheet';
import { NarrativeLog } from './components/NarrativeLog';
import { CombatHUD } from './components/CombatHUD';
import { ActionControls } from './components/ActionControls';
import { DiceRollModal } from './components/DiceRollModal';
import { InventoryModal } from './components/InventoryModal';
import { BestiaryModal } from './components/BestiaryModal';
import { WorldStatusPanel } from './components/WorldStatusPanel';
import { NpcDialogueModal } from './components/NpcDialogueModal';
import { NewCampaignModal } from './components/NewCampaignModal';
import { SavesModal } from './components/SavesModal';
import { MainMenu } from './components/MainMenu';
import { LoadingScreen } from './components/LoadingScreen';
import { OptionsModal } from './components/OptionsModal';
import { CreditsModal } from './components/CreditsModal';
import { GameOverModal } from './components/GameOverModal';
import { 
  CampaignSetting, 
  Character, 
  GameSession, 
  Choice, 
  DiceRollResult, 
  SkillRequirement, 
  Item, 
  NarrativeTurn,
  AttributeName,
  NPC
} from './types';
import { calculateLevelUp, getAttributeModifier } from './utils/gameRules';
import { sound } from './utils/audio';
import confetti from 'canvas-confetti';

const STORAGE_ACTIVE_SESSION_KEY = 'rpg_chronicles_active_session';
const STORAGE_SAVES_KEY = 'rpg_chronicles_saves';

export default function App() {
  const [session, setSession] = useState<GameSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // Modals
  const [isNewCampaignOpen, setIsNewCampaignOpen] = useState(false);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isCreditsOpen, setIsCreditsOpen] = useState(false);
  const [isReviewingGameOver, setIsReviewingGameOver] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isBestiaryOpen, setIsBestiaryOpen] = useState(false);
  const [isWorldPanelOpen, setIsWorldPanelOpen] = useState(false);
  const [isSavesOpen, setIsSavesOpen] = useState(false);
  const [isDialogueOpen, setIsDialogueOpen] = useState(false);
  const [activeNpc, setActiveNpc] = useState<NPC | null>(null);

  // Dice Roll Modal State
  const [diceModalState, setDiceModalState] = useState<{
    isOpen: boolean;
    actionText: string;
    skillRequirement: SkillRequirement;
  }>({
    isOpen: false,
    actionText: '',
    skillRequirement: { attribute: 'strength', dc: 10 }
  });

  // Load active session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_ACTIVE_SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.character && parsed.turnHistory?.length > 0) {
          setSession(parsed);
          return;
        }
      }
    } catch {}
    // If no active session, open New Campaign modal
    setIsNewCampaignOpen(true);
  }, []);

  // Save session to localStorage when updated
  const saveSessionToStorage = (s: GameSession) => {
    try {
      // 1. Save as current active session
      localStorage.setItem(STORAGE_ACTIVE_SESSION_KEY, JSON.stringify(s));
      
      // 2. Sistema de Salvamento Automático (Ironman)
      // Salva a saga sempre a cada consequência, impedindo retornar no tempo
      const storedSaves = localStorage.getItem(STORAGE_SAVES_KEY);
      let saves: GameSession[] = storedSaves ? JSON.parse(storedSaves) : [];
      
      const index = saves.findIndex(save => save.id === s.id);
      if (index !== -1) {
        saves[index] = s;
      } else {
        saves.unshift(s);
      }
      localStorage.setItem(STORAGE_SAVES_KEY, JSON.stringify(saves));
    } catch {}
  };

  // 1. START NEW CAMPAIGN
  const handleStartCampaign = async (setting: CampaignSetting, character: Character) => {
    setIsNewCampaignOpen(false);
    setIsLoading(true);

    try {
      const res = await fetch('/api/rpg/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ setting, character })
      });
      const data = await res.json();

      const initialTurn: NarrativeTurn = {
        id: `turn_1_${Date.now()}`,
        turnNumber: 1,
        narration: data.narration,
        location: data.location || setting.initialScenario,
        timeOfDay: data.timeOfDay || 'Crepúsculo',
        weather: data.weather || 'Tempo Fechado',
        impactSummary: data.impactSummary || ['Início da sua saga neste mundo.'],
        choices: data.choices || [],
        hpDelta: data.hpDelta || 0,
        energyDelta: data.energyDelta || 0,
        goldDelta: data.goldDelta || 0,
        timestamp: Date.now()
      };

      const newSession: GameSession = {
        id: `session_${Date.now()}`,
        name: `${character.name} - ${setting.title}`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        setting,
        character: {
          ...character,
          inventory: [...character.inventory, ...(data.itemsGained || [])]
        },
        worldState: {
          location: data.location || setting.initialScenario,
          tensionLevel: 3,
          factions: setting.factions || [],
          activeEffects: [],
          timelineLog: [{ turn: 1, event: 'Chegada ao cenário inicial.' }],
          inCombat: data.combatUpdate?.inCombat || false,
          activeEnemies: data.combatUpdate?.activeEnemies || []
        },
        turnHistory: [initialTurn],
        quests: data.questsUpdated || [],
        npcs: data.npcsMet || [],
        bestiary: [],
        isGameOver: false
      };

      setIsTyping(true);
      setIsReviewingGameOver(false);
      setSession(newSession);
      saveSessionToStorage(newSession);

      // Start procedural ambience if music is enabled
      if (sound.ambienceEnabled) {
        sound.startAmbience(setting.genre);
      }
    } catch (err) {
      console.error('Error starting campaign:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. PLAYER SELECTS A PRESET CHOICE
  const handleSelectChoice = (choice: Choice) => {
    if (choice.requiredSkill) {
      setDiceModalState({
        isOpen: true,
        actionText: choice.text,
        skillRequirement: choice.requiredSkill
      });
    } else {
      executeTurn(choice.text);
    }
  };

  // 3. PLAYER SUBMITS A FREEFORM CUSTOM ACTION
  const handleSubmitCustomAction = (customAction: string) => {
    // Check if custom action might need a check or execute directly
    executeTurn(customAction);
  };

  // 4. DICE ROLL MODAL COMPLETION
  const handleDiceRollComplete = (result: DiceRollResult) => {
    const actionText = diceModalState.actionText;
    setDiceModalState(prev => ({ ...prev, isOpen: false }));
    executeTurn(actionText, result);
  };

  // 5. EXECUTE TURN VIA SERVER
  const executeTurn = async (playerAction: string, diceRollResult?: DiceRollResult, currentSessionOverride?: GameSession) => {
    const targetSession = currentSessionOverride || session;
    if (!targetSession || isLoading) return;
    setIsLoading(true);

    try {
      const res = await fetch('/api/rpg/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setting: targetSession.setting,
          character: targetSession.character,
          worldState: targetSession.worldState,
          turnHistory: targetSession.turnHistory,
          playerAction,
          diceRollResult,
          quests: targetSession.quests,
          npcs: targetSession.npcs
        })
      });
      const data = await res.json();

      // Check for quest updates to play mission sounds
      let newlyCompletedQuest = false;
      let newlyStartedQuest = false;

      // Merge Quests
      let updatedQuests = [...targetSession.quests];
      if (data.questsUpdated && data.questsUpdated.length > 0) {
        data.questsUpdated.forEach((newQ: any) => {
          const existingIdx = updatedQuests.findIndex(q => q.id === newQ.id || q.title === newQ.title);
          if (existingIdx >= 0) {
            const oldStatus = updatedQuests[existingIdx].status;
            if (oldStatus !== 'completed' && newQ.status === 'completed') {
              newlyCompletedQuest = true;
            }
            updatedQuests[existingIdx] = { ...updatedQuests[existingIdx], ...newQ };
          } else {
            updatedQuests.push(newQ);
            if (newQ.status !== 'completed') {
               newlyStartedQuest = true;
            }
          }
        });
      }

      // Audio cues based on action outcome
      if (newlyCompletedQuest) {
        sound.playMissionComplete();
      } else if (newlyStartedQuest) {
        sound.playMissionStart();
      } else if (diceRollResult?.critical && diceRollResult.roll === 20) {
        sound.playCriticalSuccess();
      } else if (diceRollResult?.critical && diceRollResult.roll === 1) {
        sound.playCriticalFail();
        setTimeout(() => sound.playSurprise(), 500);
      } else if (data.hpDelta && data.hpDelta <= -15) {
        sound.playTensionStab();
        sound.playSwordClash();
      } else if (data.hpDelta && data.hpDelta < 0) {
        sound.playSwordClash();
      } else if (data.goldDelta && data.goldDelta > 0) {
        sound.playButtonClick();
      } else {
        sound.playPageTurn();
      }

      // Calculate HP and Energy changes
      let updatedHp = Math.max(0, Math.min(targetSession.character.maxHp, targetSession.character.hp + (data.hpDelta || 0)));
      let updatedEnergy = Math.max(0, Math.min(targetSession.character.maxEnergy, targetSession.character.energy + (data.energyDelta || 0)));
      let updatedGold = Math.max(0, targetSession.character.gold + (data.goldDelta || 0));

      // Calculate XP and Level Up
      const xpGained = data.xpGained || 25;
      const { updatedChar, didLevelUp } = calculateLevelUp(
        {
          ...targetSession.character,
          hp: updatedHp,
          energy: updatedEnergy,
          gold: updatedGold
        },
        xpGained
      );

      if (didLevelUp) {
        sound.playLevelUp();
        try {
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.5 }
          });
        } catch {}
      }

      // Merge inventory items
      let updatedInventory = [...targetSession.character.inventory];
      if (data.itemsGained && data.itemsGained.length > 0) {
        updatedInventory = [...updatedInventory, ...data.itemsGained];
      }
      if (data.itemsLost && data.itemsLost.length > 0) {
        updatedInventory = updatedInventory.filter(
          item => !data.itemsLost.includes(item.name) && !data.itemsLost.includes(item.id)
        );
      }

      // Merge NPCs
      let updatedNpcs = [...targetSession.npcs];
      if (data.npcsMet && data.npcsMet.length > 0) {
        data.npcsMet.forEach((newNpc: any) => {
          const existingIdx = updatedNpcs.findIndex(n => n.id === newNpc.id || n.name === newNpc.name);
          if (existingIdx >= 0) {
            updatedNpcs[existingIdx] = { ...updatedNpcs[existingIdx], ...newNpc };
          } else {
            updatedNpcs.push(newNpc);
          }
        });
      }

      // Merge Factions & Reputation
      let updatedFactions = [...targetSession.worldState.factions];
      if (data.reputationChanges && data.reputationChanges.length > 0) {
        data.reputationChanges.forEach((rc: any) => {
          const fIdx = updatedFactions.findIndex(f => f.name.toLowerCase().includes(rc.faction.toLowerCase()));
          if (fIdx >= 0) {
            updatedFactions[fIdx] = {
              ...updatedFactions[fIdx],
              reputation: Math.max(-100, Math.min(100, updatedFactions[fIdx].reputation + rc.delta))
            };
          }
        });
      }

      // Merge Bestiary
      let updatedBestiary = [...(targetSession.bestiary || [])];
      if (data.creaturesEncountered && data.creaturesEncountered.length > 0) {
        data.creaturesEncountered.forEach((newC: any) => {
          const existingIdx = updatedBestiary.findIndex(c => c.id === newC.id || c.name === newC.name);
          if (existingIdx >= 0) {
            updatedBestiary[existingIdx] = {
              ...updatedBestiary[existingIdx],
              ...newC,
              encounters: (updatedBestiary[existingIdx].encounters || 1) + 1
            };
          } else {
            updatedBestiary.push({ ...newC, encounters: 1 });
          }
        });
      }

      const turnNumber = targetSession.turnHistory.length + 1;
      const newTurn: NarrativeTurn = {
        id: `turn_${turnNumber}_${Date.now()}`,
        turnNumber,
        playerAction,
        diceRollResult,
        narration: data.narration,
        location: data.location || targetSession.worldState.location,
        timeOfDay: data.timeOfDay || targetSession.turnHistory[targetSession.turnHistory.length - 1]?.timeOfDay,
        weather: data.weather || targetSession.turnHistory[targetSession.turnHistory.length - 1]?.weather,
        impactSummary: data.impactSummary || [],
        choices: data.choices || [],
        hpDelta: data.hpDelta || 0,
        energyDelta: data.energyDelta || 0,
        goldDelta: data.goldDelta || 0,
        xpGained,
        itemsGained: data.itemsGained || [],
        itemsLost: data.itemsLost || [],
        questsUpdated: data.questsUpdated || [],
        npcsMet: data.npcsMet || [],
        timestamp: Date.now()
      };

      const isGameOver = updatedChar.hp <= 0 || !!data.isGameOver;

      const updatedSession: GameSession = {
        ...targetSession,
        updatedAt: Date.now(),
        character: {
          ...updatedChar,
          inventory: updatedInventory
        },
        worldState: {
          ...targetSession.worldState,
          location: data.location || targetSession.worldState.location,
          factions: updatedFactions,
          timelineLog: [
            ...targetSession.worldState.timelineLog,
            { turn: turnNumber, event: playerAction }
          ],
          inCombat: data.combatUpdate ? data.combatUpdate.inCombat : (targetSession.worldState.inCombat || false),
          activeEnemies: data.combatUpdate ? data.combatUpdate.activeEnemies : (targetSession.worldState.activeEnemies || [])
        },
        turnHistory: [...targetSession.turnHistory, newTurn],
        quests: updatedQuests,
        npcs: updatedNpcs,
        bestiary: updatedBestiary,
        isGameOver,
        gameOverReason: data.gameOverReason || (updatedChar.hp <= 0 ? 'Seus ferimentos foram fatais e você caiu em combate.' : undefined)
      };

      setIsTyping(true);
      setSession(updatedSession);
      saveSessionToStorage(updatedSession);

      if (isGameOver) {
        sound.playCriticalFail();
        if (sound.ambienceEnabled) sound.startAmbience(targetSession.setting.genre, 'mystery');
      } else if (sound.ambienceEnabled) {
        let newMood: 'neutral' | 'tension' | 'combat' | 'triumph' | 'mystery' = 'neutral';
        if (data.combatUpdate?.inCombat) {
          newMood = 'combat';
        } else if (updatedHp <= targetSession.character.maxHp * 0.3) {
          newMood = 'tension';
        } else if (data.choices?.some((c: any) => c.type === 'combat')) {
          newMood = 'combat';
        } else if (newlyCompletedQuest) {
          newMood = 'triumph';
          // Revert to neutral after some time
          setTimeout(() => {
             if (sound.ambienceEnabled && sound.currentMood === 'triumph') {
                sound.startAmbience(targetSession.setting.genre, 'neutral');
             }
          }, 8000);
        }
        sound.startAmbience(targetSession.setting.genre, newMood);
      }
    } catch (err) {
      console.error('Error executing turn:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 6. USE CONSUMABLE ITEM
  const handleUseItem = (item: Item) => {
    if (!session || isLoading) return;
    const hpBoost = item.statsModifier?.hp || 0;
    const energyBoost = item.statsModifier?.energy || 0;

    const updatedHp = Math.min(session.character.maxHp, session.character.hp + hpBoost);
    const updatedEnergy = Math.min(session.character.maxEnergy, session.character.energy + energyBoost);
    const updatedInventory = session.character.inventory.filter(i => i.id !== item.id);

    const updatedSession: GameSession = {
      ...session,
      character: {
        ...session.character,
        hp: updatedHp,
        energy: updatedEnergy,
        inventory: updatedInventory
      }
    };

    setSession(updatedSession);
    saveSessionToStorage(updatedSession);
    setIsInventoryOpen(false); // Close inventory modal

    // Play click sound and advance game state through the AI
    sound.playDecisionClick();
    executeTurn(`O jogador utilizou o item: ${item.name}. ${item.description}`, undefined, updatedSession);
  };

  // 7. EQUIP / UNEQUIP ITEM
  const handleEquipItem = (rawItem: Item) => {
    if (!session || isLoading) return;
    
    // Sanitize item slot if missing
    let item = { ...rawItem };
    if (item.slot === 'ring') item.slot = 'ring1';
    if (!item.slot && (item.type === 'weapon' || item.type === 'armor')) {
      if (item.type === 'weapon') item.slot = 'weapon';
      else if (item.type === 'armor') item.slot = 'chest';
    }

    const isEquipping = !item.equipped;
    const updatedInventory = session.character.inventory.map(i => {
      // If we are unequipping this specific item
      if (!isEquipping && i.id === item.id) {
        return { ...i, equipped: false };
      }
      
      if (isEquipping) {
        // Unequip any other item that shares the exact same slot
        if (item.slot && i.slot === item.slot && i.id !== item.id) {
          return { ...i, equipped: false };
        }
        
        // Handle Weapon 2H vs Weapon/Offhand
        if (item.slot === 'weapon2h' && (i.slot === 'weapon' || i.slot === 'offhand') && i.equipped) {
          return { ...i, equipped: false };
        }
        if ((item.slot === 'weapon' || item.slot === 'offhand') && i.slot === 'weapon2h' && i.equipped) {
          return { ...i, equipped: false };
        }
        
        if (i.id === item.id) {
          return { ...i, equipped: true, slot: item.slot };
        }
      }
      
      return i;
    });

    const updatedSession: GameSession = {
      ...session,
      character: {
        ...session.character,
        inventory: updatedInventory
      }
    };

    setSession(updatedSession);
    saveSessionToStorage(updatedSession);
    
    sound.playDecisionClick();
    const actionText = isEquipping 
      ? `O jogador equipou o item: ${item.name}. ${item.description}`
      : `O jogador desequipou o item: ${item.name}.`;
    executeTurn(actionText, undefined, updatedSession);
  };

  // 8. REVIVE ON GAME OVER
  const handleRevive = () => {
    setIsReviewingGameOver(false);
    if (!session) return;
    const revivedSession: GameSession = {
      ...session,
      character: {
        ...session.character,
        hp: Math.round(session.character.maxHp * 0.5)
      },
      isGameOver: false,
      gameOverReason: undefined
    };
    setSession(revivedSession);
    saveSessionToStorage(revivedSession);
  };

  // 9. SAVE TO SAVES LIST
  const handleSaveCurrentSession = (saveName: string) => {
    if (!session) return;
    try {
      const stored = localStorage.getItem(STORAGE_SAVES_KEY);
      const saves: GameSession[] = stored ? JSON.parse(stored) : [];
      const newSave: GameSession = {
        ...session,
        id: `save_${Date.now()}`,
        name: saveName,
        updatedAt: Date.now()
      };
      const filtered = saves.filter(s => s.id !== newSave.id);
      filtered.unshift(newSave);
      localStorage.setItem(STORAGE_SAVES_KEY, JSON.stringify(filtered));
      sound.playLevelUp();
    } catch {}
  };

  const handleUpgradeAttribute = (attr: AttributeName) => {
    if (!session || session.character.availableAttributePoints <= 0) return;
    
    setSession(prev => {
      if (!prev) return prev;
      
      const newScore = (prev.character.attributes[attr] || 10) + 1;
      
      const nextSession = {
        ...prev,
        character: {
          ...prev.character,
          availableAttributePoints: prev.character.availableAttributePoints - 1,
          attributes: {
            ...prev.character.attributes,
            [attr]: newScore
          }
        }
      };

      // Recalculate max HP and Energy if CON or INT increased
      if (attr === 'constitution') {
        const mod = getAttributeModifier(newScore);
        const diff = (100 + mod * 10) - (100 + getAttributeModifier(newScore - 1) * 10);
        nextSession.character.maxHp += diff;
        nextSession.character.hp += diff;
      } else if (attr === 'intelligence') {
        const mod = getAttributeModifier(newScore);
        const diff = (50 + mod * 5) - (50 + getAttributeModifier(newScore - 1) * 5);
        nextSession.character.maxEnergy += diff;
        nextSession.character.energy += diff;
      }

      localStorage.setItem(STORAGE_ACTIVE_SESSION_KEY, JSON.stringify(nextSession));
      return nextSession;
    });
  };

  // Current choices from latest turn
  const latestTurn = session?.turnHistory[session.turnHistory.length - 1];
  const currentChoices = latestTurn?.choices || [];

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {isLoading && !session ? (
        <LoadingScreen />
      ) : session ? (
        <>
          {/* Top Sticky App Navigation */}
          <Header
            setting={session.setting}
            turnNumber={session.turnHistory.length}
            location={session.worldState.location}
            onOpenSaves={() => setIsSavesOpen(true)}
            onNewGame={() => setIsNewCampaignOpen(true)}
            onOpenWorldPanel={() => setIsWorldPanelOpen(true)}
            onOpenInventory={() => setIsInventoryOpen(true)}
            onOpenBestiary={() => setIsBestiaryOpen(true)}
            onOptions={() => setIsOptionsOpen(true)}
            onReturnToMenu={() => setSession(null)}
            inventoryCount={session.character.inventory.length}
            activeQuestsCount={session.quests.filter(q => q.status === 'active').length}
          />

          {/* Main Game Stage */}
          <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 min-h-0">
            {/* Left Sidebar HUD (Character Sheet) */}
            <aside className="lg:col-span-4 flex flex-col gap-4">
              <CharacterSheet
                character={session.character}
                onOpenInventory={() => setIsInventoryOpen(true)}
                onUpgradeAttribute={handleUpgradeAttribute}
              />

              {/* Quick Quests summary card on desktop */}
              <div className="hidden lg:block p-4 rounded-xl bg-stone-900/80 border border-stone-800 backdrop-blur-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Missão Ativa
                  </span>
                  <button
                    onClick={() => { sound.playButtonClick(); setIsWorldPanelOpen(true); }}
                    className="text-[10px] text-stone-400 hover:text-stone-200"
                  >
                    Ver Todas →
                  </button>
                </div>
                {session.quests.find(q => q.status === 'active') ? (
                  <div>
                    <h4 className="text-xs font-bold text-stone-200">
                      {session.quests.find(q => q.status === 'active')?.title}
                    </h4>
                    <p className="text-[11px] text-stone-400 mt-1 font-serif line-clamp-2">
                      {session.quests.find(q => q.status === 'active')?.description}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 italic">Nenhuma missão no momento.</p>
                )}
              </div>
            </aside>

            {/* Right Column: Narrative Log & Action Decisions */}
            <section className="lg:col-span-8 flex flex-col gap-4 min-h-[500px]">
              {/* Combat HUD */}
              {session.worldState.inCombat && session.worldState.activeEnemies && (
                <CombatHUD enemies={session.worldState.activeEnemies} />
              )}
              {/* Chronicle Story Book */}
              <NarrativeLog
                turnHistory={session.turnHistory}
                isLoading={isLoading}
                isTyping={isTyping}
                onTypingComplete={() => setIsTyping(false)}
              />

              {/* Player Decisions & Freeform Input */}
              {!session.isGameOver && !isTyping && (
                <ActionControls
                  choices={currentChoices}
                  isLoading={isLoading}
                  onSelectChoice={handleSelectChoice}
                  onSubmitCustomAction={handleSubmitCustomAction}
                  skills={session.character.skills}
                  inCombat={session.worldState.inCombat}
                />
              )}
              
              {/* Game Over Review Banner */}
              {session.isGameOver && isReviewingGameOver && (
                <div className="p-4 sm:p-6 bg-red-950/40 border border-red-900/50 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md">
                  <div>
                    <h3 className="text-red-400 font-bold font-serif text-lg mb-1">Fim da Jornada</h3>
                    <p className="text-stone-400 text-sm">Você está revendo os eventos passados desta história.</p>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <button
                      onClick={() => setIsReviewingGameOver(false)}
                      className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-sm rounded-xl transition-colors border border-stone-800"
                    >
                      Voltar à Tela de Morte
                    </button>
                    <button
                      onClick={() => {
                        setSession(null);
                        setIsNewCampaignOpen(true);
                        setIsReviewingGameOver(false);
                      }}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm rounded-xl transition-colors"
                    >
                      Nova Campanha
                    </button>
                  </div>
                </div>
              )}
            </section>
          </main>
        </>
      ) : (
<MainMenu
          onNewGame={() => setIsNewCampaignOpen(true)}
          onLoadGame={() => setIsSavesOpen(true)}
          onOptions={() => setIsOptionsOpen(true)}
          onCredits={() => setIsCreditsOpen(true)}
        />
      )}

      {/* MODALS */}
      {/* 1. New Campaign & Character Creator */}
      <NewCampaignModal
        isOpen={isNewCampaignOpen}
        onClose={session ? () => setIsNewCampaignOpen(false) : undefined}
        onStartCampaign={handleStartCampaign}
      />

      <OptionsModal isOpen={isOptionsOpen} onClose={() => setIsOptionsOpen(false)} />
      <CreditsModal isOpen={isCreditsOpen} onClose={() => setIsCreditsOpen(false)} />

      {/* 2. D20 Dice Roll Modal */}
      <DiceRollModal
        isOpen={diceModalState.isOpen}
        actionText={diceModalState.actionText}
        skillRequirement={diceModalState.skillRequirement}
        attributes={session?.character.attributes || { strength: 10, agility: 10, intelligence: 10, charisma: 10, constitution: 10 }}
        onComplete={handleDiceRollComplete}
      />

      {/* 3. Inventory & Gear Modal */}
      {session && (
        <InventoryModal
          isOpen={isInventoryOpen}
          onClose={() => setIsInventoryOpen(false)}
          character={session.character}
          onUseItem={handleUseItem}
          onEquipItem={handleEquipItem}
        />
      )}

      {/* 4. World Status & Quests Panel */}
      {session && (
        <WorldStatusPanel
          isOpen={isWorldPanelOpen}
          onClose={() => setIsWorldPanelOpen(false)}
          worldState={session.worldState}
          quests={session.quests}
          npcs={session.npcs}
          onTalkToNpc={(npc) => {
            setIsWorldPanelOpen(false);
            setActiveNpc(npc);
            setIsDialogueOpen(true);
          }}
        />
      )}

      {/* NPC Dialogue Modal */}
      {session && activeNpc && (
        <NpcDialogueModal
          isOpen={isDialogueOpen}
          onClose={() => setIsDialogueOpen(false)}
          npc={activeNpc}
          session={session}
          onDialogueComplete={(updatedNpc, newQuest) => {
            const updatedSession = { ...session };
            // Update NPC in list
            const npcIndex = updatedSession.npcs.findIndex(n => n.id === updatedNpc.id);
            if (npcIndex !== -1) {
              updatedSession.npcs[npcIndex] = updatedNpc;
            }
            // Add new quest if given
            if (newQuest) {
              updatedSession.quests.push(newQuest);
            }
            setSession(updatedSession);
            saveSessionToStorage(updatedSession);
          }}
        />
      )}

      {/* Bestiary Modal */}
      {session && (
        <BestiaryModal
          isOpen={isBestiaryOpen}
          onClose={() => setIsBestiaryOpen(false)}
          bestiary={session.bestiary || []}
        />
      )}

      {/* 5. Saves & Sessions Modal */}
      <SavesModal
        isOpen={isSavesOpen}
        onClose={() => setIsSavesOpen(false)}
        currentSession={session}
        onLoadSession={(s) => {
          setIsReviewingGameOver(false);
          setSession(s);
          saveSessionToStorage(s);
        }}
        onSaveCurrentSession={handleSaveCurrentSession}
      />

      {/* 6. Game Over Epilogue Modal */}
      {session && (
        <GameOverModal
          isOpen={session.isGameOver && !isReviewingGameOver}
          reason={session.gameOverReason}
          session={session}
          onRevive={handleRevive}
          onReview={() => setIsReviewingGameOver(true)}
          onNewGame={() => {
            setSession(null);
            setIsNewCampaignOpen(true);
          }}
        />
      )}
    </div>
  );
}
