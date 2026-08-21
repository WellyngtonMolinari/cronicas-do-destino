import React, { useState } from 'react';
import { 
  X, Shield, Sword, FlaskConical, Gem, Map, Coins,
  Heart, Zap, Info, Crosshair, Brain, Smile, Flame, User, Footprints, HardHat, Shirt, Hand, PersonStanding, Circle, Target
} from 'lucide-react';
import { Character, Item, EquipmentSlot } from '../types';
import { sound } from '../utils/audio';
import { calculateTotalStats } from '../utils/gameRules';

interface InventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: Character;
  onUseItem: (item: Item) => void;
  onEquipItem: (item: Item) => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  isOpen,
  onClose,
  character,
  onUseItem,
  onEquipItem
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const selectedItem = selectedItemId ? character.inventory.find(i => i.id === selectedItemId) || null : null;

  if (!isOpen) return null;

  const totalStats = calculateTotalStats(character);

  const getItemIcon = (type: string, slot?: string) => {
    switch (type) {
      case 'weapon': return <Sword className="w-4 h-4 text-rose-400" />;
      case 'armor': 
      case 'equipment': 
        if (slot === 'head') return <HardHat className="w-4 h-4 text-amber-400" />;
        if (slot === 'chest') return <Shirt className="w-4 h-4 text-amber-400" />;
        if (slot === 'hands') return <Hand className="w-4 h-4 text-amber-400" />;
        if (slot === 'boots') return <Footprints className="w-4 h-4 text-amber-400" />;
        if (slot === 'legs') return <PersonStanding className="w-4 h-4 text-amber-400" />;
        if (slot === 'ring1' || slot === 'ring2' || slot === 'ring') return <Circle className="w-4 h-4 text-amber-400" />;
        if (slot === 'accessory') return <Gem className="w-4 h-4 text-amber-400" />;
        if (slot === 'quiver') return <Target className="w-4 h-4 text-amber-400" />;
        if (slot === 'offhand') return <Shield className="w-4 h-4 text-amber-400" />;
        return <Shield className="w-4 h-4 text-amber-400" />;
      case 'consumable': return <FlaskConical className="w-4 h-4 text-emerald-400" />;
      case 'artifact': return <Gem className="w-4 h-4 text-purple-400" />;
      case 'quest': return <Map className="w-4 h-4 text-cyan-400" />;
      default: return <Gem className="w-4 h-4 text-stone-400" />;
    }
  };

  const getItemTypeBadge = (type: string) => {
    const map: Record<string, { label: string, color: string }> = {
      weapon: { label: 'Arma', color: 'bg-rose-950/80 text-rose-300 border-rose-800' },
      armor: { label: 'Armadura', color: 'bg-amber-950/80 text-amber-300 border-amber-800' },
      equipment: { label: 'Equipamento', color: 'bg-amber-950/80 text-amber-300 border-amber-800' },
      consumable: { label: 'Consumível', color: 'bg-emerald-950/80 text-emerald-300 border-emerald-800' },
      artifact: { label: 'Artefato', color: 'bg-purple-950/80 text-purple-300 border-purple-800' },
      quest: { label: 'Missão', color: 'bg-cyan-950/80 text-cyan-300 border-cyan-800' },
    };
    const t = map[type] || { label: 'Geral', color: 'bg-stone-800 text-stone-300 border-stone-700' };
    return <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${t.color}`}>{t.label}</span>;
  };

  const getSlotName = (slot?: EquipmentSlot) => {
    switch (slot) {
      case 'head': return 'Cabeça';
      case 'chest': return 'Peitoral';
      case 'hands': return 'Luvas';
      case 'legs': return 'Pernas';
      case 'boots': return 'Botas';
      case 'weapon': return 'Arma (1M)';
      case 'weapon2h': return 'Arma (2M)';
      case 'offhand': return 'Escudo / Secundária';
      case 'quiver': return 'Aljava';
      case 'accessory': return 'Acessório';
      case 'ring1': return 'Anel 1';
      case 'ring2': return 'Anel 2';
      case 'ring': return 'Anel';
      default: return 'Espaço';
    }
  };

  const handleUse = (item: Item) => {
    sound.playHeal();
    onUseItem(item);
    if (selectedItem?.id === item.id) {
      setSelectedItemId(null);
    }
  };

  // Define layout structure for the Paper Doll
  const slotsLeft: EquipmentSlot[] = ['head', 'chest', 'hands', 'legs', 'boots'];
  const slotsRight: EquipmentSlot[] = ['weapon', 'offhand', 'accessory', 'ring1', 'ring2'];
  
  const equippedItems = character.inventory.filter(i => i.equipped && i.slot);
  const getEquippedInSlot = (slot: EquipmentSlot) => equippedItems.find(i => i.slot === slot || (slot === 'weapon' && i.slot === 'weapon2h'));

  const renderAnatomicalSlot = (slot: EquipmentSlot) => {
    const item = getEquippedInSlot(slot);
    const is2HWeapon = item && item.slot === 'weapon2h';
    const displaySlotName = is2HWeapon && slot === 'weapon' ? 'Arma (2M)' : getSlotName(slot);
    const has2H = equippedItems.some(i => i.slot === 'weapon2h');
    const isDisabled = slot === 'offhand' && has2H;
    const isSelected = selectedItemId === (item?.id);

    return (
      <div 
        key={slot}
        onClick={() => item && !isDisabled && setSelectedItemId(item.id)}
        className="flex flex-col items-center justify-center group"
      >
        <div 
          className={`w-[52px] h-[52px] rounded-lg flex items-center justify-center relative transition-all
            ${item && !isDisabled ? (isSelected ? 'bg-amber-950/60 border-amber-400 border-2 shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'bg-amber-950/20 border-amber-500/40 border shadow-[inset_0_0_8px_rgba(245,158,11,0.2)] cursor-pointer hover:border-amber-400') 
            : isDisabled ? 'bg-stone-950/30 border-stone-900 border-dashed opacity-30 cursor-not-allowed' 
            : 'bg-stone-950 border-stone-800/80 border-dashed opacity-60 cursor-pointer hover:border-stone-500'}`}
        >
          {item && !isDisabled ? getItemIcon(item.type, item.slot) : <div className="text-stone-700/50">{getItemIcon('equipment', slot)}</div>}
          
          {/* Tooltip on hover */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-stone-900 text-stone-300 text-[10px] uppercase tracking-wider font-bold rounded border border-stone-700 opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity z-50 shadow-xl">
            {displaySlotName}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-6xl bg-stone-900 border border-stone-800 rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[95vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-100">
                Ficha do Personagem & Equipamentos
              </h3>
              <p className="text-xs text-stone-400">
                {character.name} - {character.level} {character.charClass}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-950 border border-stone-800 text-amber-400 font-mono text-sm">
              <Coins className="w-4 h-4" />
              <span>{character.gold}</span>
            </div>
            <button
              onClick={() => { sound.playButtonClick(); onClose(); }}
              className="p-1.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-400 hover:text-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Paper Doll */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-stone-950 border border-stone-800">
              <h4 className="text-[11px] text-center font-semibold uppercase tracking-wider text-stone-500 mb-4 border-b border-stone-800/50 pb-2">Equipamento Atual</h4>
              
              <div className="relative w-full max-w-[320px] mx-auto h-[360px] border border-stone-800 rounded-xl bg-stone-950 overflow-hidden shadow-inner flex items-center justify-center">
                {/* Background Silhouette */}
                <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                  <User className="w-64 h-80 text-stone-500" strokeWidth={0.5} />
                </div>
                
                {/* Center Column */}
                <div className="absolute left-1/2 -translate-x-1/2 top-4"> {renderAnatomicalSlot('head')} </div>
                <div className="absolute left-1/2 -translate-x-1/2 top-[76px]"> {renderAnatomicalSlot('accessory')} </div>
                <div className="absolute left-1/2 -translate-x-1/2 top-[148px]"> {renderAnatomicalSlot('chest')} </div>
                <div className="absolute left-1/2 -translate-x-1/2 top-[220px]"> {renderAnatomicalSlot('legs')} </div>
                <div className="absolute left-1/2 -translate-x-1/2 top-[292px]"> {renderAnatomicalSlot('boots')} </div>

                {/* Left Side */}
                <div className="absolute left-8 top-[100px]"> {renderAnatomicalSlot('weapon')} </div>
                <div className="absolute left-8 top-[172px]"> {renderAnatomicalSlot('hands')} </div>
                <div className="absolute left-8 top-[244px]"> {renderAnatomicalSlot('ring1')} </div>
                
                {/* Right Side */}
                <div className="absolute right-8 top-[100px]"> {renderAnatomicalSlot('offhand')} </div>
                <div className="absolute right-8 top-[172px]"> {renderAnatomicalSlot('quiver')} </div>
                <div className="absolute right-8 top-[244px]"> {renderAnatomicalSlot('ring2')} </div>
              </div>

            </div>

            {/* Stats Panel */}
            <div className="p-4 rounded-xl bg-stone-950 border border-stone-800">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center justify-between p-2 rounded-lg bg-stone-900 border border-stone-800 text-xs">
                  <div className="flex items-center gap-1.5 text-rose-400"><Sword className="w-3.5 h-3.5" /> Ataque</div>
                  <span className="font-bold text-stone-200">{totalStats.attack}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-stone-900 border border-stone-800 text-xs">
                  <div className="flex items-center gap-1.5 text-blue-400"><Shield className="w-3.5 h-3.5" /> Defesa</div>
                  <span className="font-bold text-stone-200">{totalStats.defense}</span>
                </div>
              </div>
              <div className="mt-3 space-y-1">
                {[
                  { key: 'strength', label: 'FOR', icon: Flame, val: totalStats.attributes.strength, color: 'text-orange-400' },
                  { key: 'agility', label: 'AGI', icon: Crosshair, val: totalStats.attributes.agility, color: 'text-emerald-400' },
                  { key: 'intelligence', label: 'INT', icon: Brain, val: totalStats.attributes.intelligence, color: 'text-cyan-400' },
                  { key: 'charisma', label: 'CAR', icon: Smile, val: totalStats.attributes.charisma, color: 'text-purple-400' },
                  { key: 'constitution', label: 'VIG', icon: Shield, val: totalStats.attributes.constitution, color: 'text-amber-400' },
                ].map(attr => (
                  <div key={attr.key} className="flex items-center justify-between text-xs p-1.5 px-2 rounded hover:bg-stone-900">
                    <div className="flex items-center gap-2 text-stone-400">
                      <attr.icon className={`w-3.5 h-3.5 ${attr.color}`} /> {attr.label}
                    </div>
                    <span className="font-mono text-stone-300 font-bold">{attr.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle Column: Backpack */}
          <div className="lg:col-span-4 space-y-4 flex flex-col h-[50vh] lg:h-auto">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block">
              Mochila (Não Equipados)
            </span>
            <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-stone-800 scrollbar-track-transparent">
              {character.inventory.filter(i => !i.equipped).length === 0 ? (
                <div className="p-6 text-center rounded-xl bg-stone-950 border border-stone-800 text-stone-500 text-xs italic">
                  Nenhum item na mochila.
                </div>
              ) : (
                character.inventory.filter(i => !i.equipped).map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => { sound.playButtonClick(); setSelectedItemId(item.id); }}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-amber-950/40 border-amber-500/60 shadow-md ring-1 ring-amber-500/40'
                          : 'bg-stone-950/70 hover:bg-stone-900 border-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 rounded-lg bg-stone-900 border border-stone-800 shrink-0">
                          {getItemIcon(item.type, item.slot)}
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-semibold text-stone-200 truncate">
                            {item.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {getItemTypeBadge(item.type)}
                            {item.slot && (
                              <span className="text-[9px] text-stone-500 border border-stone-700 px-1 rounded">
                                {getSlotName(item.slot)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Inspector */}
          <div className="lg:col-span-3">
            <div className="h-full p-4 rounded-xl bg-stone-950 border border-stone-800 flex flex-col justify-between min-h-[300px]">
              {selectedItem ? (
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-stone-800">
                    <div>
                      <h4 className="text-sm font-bold text-amber-300">
                        {selectedItem.name}
                      </h4>
                      <div className="mt-1 flex items-center gap-2">
                        {getItemTypeBadge(selectedItem.type)}
                        {selectedItem.slot && <span className="text-[10px] text-stone-400">{getSlotName(selectedItem.slot)}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-mono text-amber-400">
                      <Coins className="w-4 h-4" />
                      <span>{selectedItem.value}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-stone-300 leading-relaxed my-4 font-serif">
                    {selectedItem.description}
                  </p>

                  {/* Consumable Stats */}
                  {selectedItem.statsModifier && (
                    <div className="p-2.5 rounded-lg bg-stone-900 border border-stone-800/80 mb-4 space-y-1 text-xs">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                        Efeitos:
                      </span>
                      {selectedItem.statsModifier.hp && (
                        <div className="flex items-center gap-1 text-emerald-400 font-mono">
                          <Heart className="w-3.5 h-3.5" />
                          <span>Restaura {selectedItem.statsModifier.hp} HP</span>
                        </div>
                      )}
                      {selectedItem.statsModifier.energy && (
                        <div className="flex items-center gap-1 text-cyan-400 font-mono">
                          <Zap className="w-3.5 h-3.5" />
                          <span>Restaura {selectedItem.statsModifier.energy} Energia</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Equipment Bonuses */}
                  {selectedItem.bonuses && (
                    <div className="p-2.5 rounded-lg bg-stone-900 border border-stone-800/80 mb-4 text-xs">
                      <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-2">
                        Bônus de Atributos:
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {selectedItem.bonuses.attack && <div className="text-stone-300">+ {selectedItem.bonuses.attack} Ataque</div>}
                        {selectedItem.bonuses.defense && <div className="text-stone-300">+ {selectedItem.bonuses.defense} Defesa</div>}
                        {selectedItem.bonuses.maxHp && <div className="text-emerald-400">+ {selectedItem.bonuses.maxHp} HP Máximo</div>}
                        {selectedItem.bonuses.maxEnergy && <div className="text-cyan-400">+ {selectedItem.bonuses.maxEnergy} Energia Máx</div>}
                        {selectedItem.bonuses.strength && <div className="text-orange-400">+ {selectedItem.bonuses.strength} Força</div>}
                        {selectedItem.bonuses.agility && <div className="text-emerald-400">+ {selectedItem.bonuses.agility} Agilidade</div>}
                        {selectedItem.bonuses.intelligence && <div className="text-cyan-400">+ {selectedItem.bonuses.intelligence} Inteligência</div>}
                        {selectedItem.bonuses.charisma && <div className="text-purple-400">+ {selectedItem.bonuses.charisma} Carisma</div>}
                        {selectedItem.bonuses.constitution && <div className="text-amber-400">+ {selectedItem.bonuses.constitution} Vigor</div>}
                      </div>
                    </div>
                  )}

                  {/* Item Actions */}
                  <div className="space-y-2 mt-4">
                    {selectedItem.type === 'consumable' && (
                      <button
                        onClick={() => handleUse(selectedItem)}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-bold text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        <FlaskConical className="w-4 h-4" />
                        <span>Consumir / Usar Item</span>
                      </button>
                    )}
                    {(selectedItem.slot || selectedItem.type === 'weapon' || selectedItem.type === 'armor') && (
                      <button
                        onClick={() => {
                          sound.playButtonClick();
                          onEquipItem(selectedItem);
                        }}
                        className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        <Shield className="w-4 h-4" />
                        <span>{selectedItem.equipped ? 'Desequipar' : 'Equipar'}</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-500">
                  <Info className="w-8 h-8 mb-2 opacity-50 text-amber-500" />
                  <p className="text-xs">Selecione um item da mochila ou equipado para inspecioná-lo.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
