import React, { useState } from 'react';
import { 
  Sparkles, 
  Sword, 
  Flame, 
  Shield, 
  Crosshair, 
  Brain, 
  Smile, 
  ArrowRight,
  Check,
  User,
  Moon,
  Mountain,
  Axe,
  Coins
} from 'lucide-react';
import { LOTR_WOW_SETTING, WOW_RACES, WOW_CLASSES } from '../data/settings';
import { CampaignSetting, Character, AttributeScores, AttributeName } from '../types';
import { getAttributeModifier, formatModifier, getAttributeLabel } from '../utils/gameRules';
import { sound } from '../utils/audio';
import { getStartingEquipment } from '../utils/getStartingEquipment';
import { getStartingSkills } from '../utils/getStartingSkills';

interface NewCampaignModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onStartCampaign: (setting: CampaignSetting, character: Character) => void;
}

export const NewCampaignModal: React.FC<NewCampaignModalProps> = ({
  isOpen,
  onClose,
  onStartCampaign
}) => {
  // Character Builder state
  const [charName, setCharName] = useState('Arthas');
  const [selectedRaceId, setSelectedRaceId] = useState(WOW_RACES[0].id);
  const [selectedClassId, setSelectedClassId] = useState(WOW_CLASSES[0].id);

  if (!isOpen) return null;


  const selectedRace = WOW_RACES.find(r => r.id === selectedRaceId) || WOW_RACES[0];
  const selectedClass = WOW_CLASSES.find(c => c.id === selectedClassId) || WOW_CLASSES[0];

  const currentAttributes = { ...(selectedClass as any).baseAttributes };
  if (currentAttributes[selectedRace.bonusAttribute as AttributeName]) {
    currentAttributes[selectedRace.bonusAttribute as AttributeName] += 2;
  }

  const handleStartGame = () => {
    sound.playLevelUp();
    
    const finalAttributes = { ...currentAttributes };

    const hpMod = getAttributeModifier(finalAttributes.constitution) * 10;
    const maxHp = selectedClass.startingHp + hpMod;

    const energyMod = getAttributeModifier(finalAttributes[selectedClass.primaryAttribute as AttributeName] || finalAttributes.intelligence) * 5;
    const maxEnergy = selectedClass.startingEnergy + energyMod;

    const character: Character = {
      name: charName.trim() || 'Aventureiro Sem Nome',
      race: selectedRace.name,
      charClass: selectedClass.name,
      archetype: `${selectedRace.name} ${selectedClass.name}`,
      title: `${selectedRace.name} ${selectedClass.name} de Azergoth`,
      level: 1,
      xp: 0,
      maxXp: 100,
      hp: maxHp,
      maxHp: maxHp,
      energy: maxEnergy,
      maxEnergy: maxEnergy,
      gold: 50,
      avatarIcon: 'Shield',
      attributes: finalAttributes,
      availableAttributePoints: 0,
      inventory: getStartingEquipment(selectedClass.id),
      statusEffects: [],
      skills: getStartingSkills(selectedClass.id)
    };

    const dynamicFactions = [
      { name: `Facção dos ${selectedRace.name}s`, description: 'A sua facção natal, leais e unidos.', reputation: 50 },
      ...selectedRace.allies.map(ally => ({ name: `Facção dos ${ally}s`, description: 'Aliados honrados em quem você pode confiar.', reputation: 25 })),
      ...selectedRace.enemies.map(enemy => ({ name: `Facção dos ${enemy}s`, description: 'Inimigos mortais que atacam ao primeiro sinal.', reputation: -50 })),
      { name: 'Mercenários Neutros', description: 'Trabalham por moedas de ouro, sem lealdade a ninguém.', reputation: 0 }
    ];

    const customizedSetting = {
      ...LOTR_WOW_SETTING,
      initialScenario: `Sua jornada começa em ${selectedRace.startingCity}. Os ventos do destino sopram. Você deve buscar os líderes locais para aceitar sua primeira Missão (Quest).`,
      factions: dynamicFactions
    };

    onStartCampaign(customizedSetting, character);
  };

  const attrList: { key: AttributeName; label: string; icon: any; color: string; desc: string }[] = [
    { key: 'strength', label: 'Força', icon: Flame, color: 'text-orange-400', desc: 'Combate corpo a corpo, força bruta.' },
    { key: 'agility', label: 'Agilidade', icon: Crosshair, color: 'text-emerald-400', desc: 'Furtividade, reflexos rápidos, esquiva.' },
    { key: 'intelligence', label: 'Inteligência', icon: Brain, color: 'text-cyan-400', desc: 'Conhecimento arcano, mana e feitiços.' },
    { key: 'charisma', label: 'Carisma', icon: Smile, color: 'text-purple-400', desc: 'Persuasão, liderança, diplomacia.' },
    { key: 'constitution', label: 'Vigor', icon: Shield, color: 'text-amber-400', desc: 'Resistência a dano, saúde total.' }
  ];

  const iconMap: Record<string, any> = { User, Moon, Mountain, Axe, Coins };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-3xl bg-stone-900 border border-stone-800 rounded-2xl p-5 sm:p-7 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-stone-800">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
              Forje seu Herói
            </span>
            <h2 className="text-lg font-bold text-stone-100">
              {LOTR_WOW_SETTING.title}
            </h2>
          </div>
        </div>

        <div className="space-y-6">
          {/* Name */}
          <div className="space-y-1">
            <label className="text-[11px] uppercase tracking-wider font-bold text-stone-400">
              Nome do Personagem
            </label>
            <input
              type="text"
              value={charName}
              onChange={(e) => setCharName(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded-lg p-3 text-sm text-stone-200 outline-none focus:border-amber-500/50"
              placeholder="Digite um nome épico..."
            />
          </div>

          {/* Race Selection */}
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-bold text-stone-400">
              Raça (+2 em um atributo base)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {WOW_RACES.map(race => {
                const isSelected = selectedRaceId === race.id;
                const IconComponent = iconMap[race.icon] || User;
                return (
                  <button
                    key={race.id}
                    onClick={() => { sound.playButtonClick(); setSelectedRaceId(race.id); }}
                    className={`p-3 rounded-xl border text-left flex flex-col items-center justify-center gap-2 transition-all ${
                      isSelected 
                        ? 'bg-amber-900/30 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                        : 'bg-stone-950/50 border-stone-800 hover:border-stone-700'
                    }`}
                  >
                    <IconComponent className={`w-6 h-6 ${isSelected ? 'text-amber-400' : 'text-stone-500'}`} />
                    <div className="text-center">
                      <div className={`text-sm font-bold ${isSelected ? 'text-stone-100' : 'text-stone-300'}`}>{race.name}</div>
                      <div className="text-[9px] text-stone-500 uppercase">+{getAttributeLabel(race.bonusAttribute as AttributeName)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Class Selection */}
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-bold text-stone-400">
              Classe (Define HP e Energia)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {WOW_CLASSES.map(cls => {
                const isSelected = selectedClassId === cls.id;
                return (
                  <button
                    key={cls.id}
                    onClick={() => { sound.playButtonClick(); setSelectedClassId(cls.id); }}
                    className={`p-3 rounded-xl border text-left flex flex-col items-center justify-center gap-2 transition-all ${
                      isSelected 
                        ? 'bg-amber-900/30 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                        : 'bg-stone-950/50 border-stone-800 hover:border-stone-700'
                    }`}
                  >
                    <div className="text-center">
                      <div className={`text-sm font-bold ${isSelected ? 'text-stone-100' : 'text-stone-300'}`}>{cls.name}</div>
                      <div className="text-[9px] text-stone-500 uppercase">Foco: {getAttributeLabel(cls.primaryAttribute as AttributeName)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Attributes */}
          <div className="bg-stone-950/50 border border-stone-800 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-stone-300 flex items-center gap-2">
                <Brain className="w-4 h-4 text-cyan-500" />
                Atributos Iniciais (Fixos)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {attrList.map(({ key, label, icon: Icon, color, desc }) => {
                const baseValue = (selectedClass as any).baseAttributes[key] || 10;
                const isPrimary = WOW_CLASSES.find(c => c.id === selectedClassId)?.primaryAttribute === key;
                const isRaceBonus = WOW_RACES.find(r => r.id === selectedRaceId)?.bonusAttribute === key;
                const raceBonus = isRaceBonus ? 2 : 0;
                const value = baseValue + raceBonus;
                const modifier = getAttributeModifier(value);
                const barColor = isPrimary ? 'bg-amber-500' : 'bg-stone-600';
                
                return (
                  <div key={key} className={`flex flex-col p-2.5 rounded-lg border transition-colors ${isPrimary ? 'bg-amber-950/20 border-amber-900/30' : 'bg-stone-900/40 border-stone-800/50'}`}>
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-stone-950 border border-stone-800/80 rounded-md">
                          <Icon className={`w-4 h-4 ${color}`} />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-stone-200 flex items-center gap-1.5">
                            {label}
                            {isPrimary && <span className="text-[9px] uppercase tracking-wider text-amber-500 font-bold bg-amber-500/10 px-1 rounded">Classe</span>}
                          </div>
                          <div className="text-[10px] text-stone-500 w-32 truncate" title={desc}>{desc}</div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end">
                        <div className="flex items-center gap-1.5">
                          {isRaceBonus && <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">+2 Raça</span>}
                          <div className="w-7 text-center text-base font-black text-stone-100">{value}</div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Graphical Horizontal Bar */}
                    <div className="w-full h-1.5 bg-stone-950 rounded-full overflow-hidden flex border border-stone-800">
                      <div className={`h-full ${barColor}`} style={{ width: `${Math.min((baseValue / 20) * 100, 100)}%` }} />
                      {isRaceBonus && (
                        <div className="h-full bg-emerald-500" style={{ width: `${(2 / 20) * 100}%` }} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-3 text-xs text-stone-500 text-center italic">
              Seus atributos são definidos pela sua <strong>Classe</strong>, somados aos bônus de <strong>Raça</strong>.
            </div>
          </div>
        </div>
        
        {/* Actions */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleStartGame}
            disabled={charName.trim().length === 0}
            className="w-full sm:w-auto px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(217,119,6,0.3)]"
          >
            Começar a Saga
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
