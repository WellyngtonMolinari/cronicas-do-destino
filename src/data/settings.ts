import { CampaignSetting } from '../types';

export const LOTR_WOW_SETTING: CampaignSetting = {
  id: 'azeroth_middle_earth',
  title: 'Crônicas de Azergoth',
  genre: 'Fantasia Medieval Épica',
  description: 'Um vasto mundo de fantasia sombria inspirado nas antigas lendas da Terra-Média com o perigo constante e as facções em guerra do universo de Warcraft. Orcs, Elfos, Humanos e Anões lutam pela sobrevivência enquanto o lorde sombrio espreita.',
  themeColor: 'from-green-950 via-stone-900 to-amber-950',
  accentColor: 'amber',
  icon: 'Shield',
  bannerDescription: 'Florestas antigas, picos nevados e castelos monumentais sob cerco.',
  initialScenario: 'O aventureiro desperta em sua cidade natal.', // Will be overwritten dynamically
  difficulty: 'Desafiador',
  factions: [], // Will be generated dynamically based on race
  suggestedArchetypes: []
};

export const WOW_RACES = [
  { 
    id: 'human', 
    name: 'Humano', 
    description: 'Adaptáveis e resilientes, construíram grandes impérios de pedra.', 
    bonusAttribute: 'charisma', 
    icon: 'User',
    startingCity: 'Ventobravo, a imponente capital murada',
    allies: ['Anão', 'Elfo'],
    enemies: ['Orc', 'Goblin']
  },
  { 
    id: 'elf', 
    name: 'Elfo', 
    description: 'Imortais e majestosos, mestres da floresta e das artes arcanas.', 
    bonusAttribute: 'agility', 
    icon: 'Moon',
    startingCity: 'Valfenda, o refúgio élfico oculto nas montanhas',
    allies: ['Humano', 'Anão'],
    enemies: ['Orc', 'Goblin']
  },
  { 
    id: 'dwarf', 
    name: 'Anão', 
    description: 'Robustos e fortes, forjadores inigualáveis com alta constituição.', 
    bonusAttribute: 'constitution', 
    icon: 'Mountain',
    startingCity: 'Altaforja, a monumental cidade subterrânea esculpida na rocha',
    allies: ['Humano', 'Elfo'],
    enemies: ['Orc', 'Goblin']
  },
  { 
    id: 'orc', 
    name: 'Orc', 
    description: 'Ferozes e destemidos, possuem força física inigualável moldada na guerra.', 
    bonusAttribute: 'strength', 
    icon: 'Axe',
    startingCity: 'Orgrimmar, a brutal fortaleza nos desfiladeiros vermelhos',
    allies: ['Goblin'],
    enemies: ['Humano', 'Elfo', 'Anão']
  },
  { 
    id: 'goblin', 
    name: 'Goblin', 
    description: 'Engenhosos e astutos, focados em explosivos, engenharia e lucro.', 
    bonusAttribute: 'intelligence', 
    icon: 'Coins',
    startingCity: 'Vilanova das Engrenagens, o ruidoso império do comércio industrial',
    allies: ['Orc'],
    enemies: ['Humano', 'Elfo', 'Anão']
  }
];

export const WOW_CLASSES = [
  { id: 'warrior', name: 'Guerreiro', description: 'Especialistas em combate corpo a corpo e armas pesadas.', primaryAttribute: 'strength', startingHp: 120, startingEnergy: 50, baseAttributes: { strength: 16, agility: 12, intelligence: 8, charisma: 10, constitution: 14 } },
  { id: 'mage', name: 'Mago', description: 'Lançadores de magias devastadoras, mestres do arcano.', primaryAttribute: 'intelligence', startingHp: 70, startingEnergy: 150, baseAttributes: { strength: 8, agility: 10, intelligence: 16, charisma: 12, constitution: 10 } },
  { id: 'rogue', name: 'Ladino', description: 'Assassinos furtivos que atacam pelas sombras.', primaryAttribute: 'agility', startingHp: 90, startingEnergy: 100, baseAttributes: { strength: 10, agility: 16, intelligence: 10, charisma: 12, constitution: 11 } },
  { id: 'paladin', name: 'Paladino', description: 'Guerreiros sagrados que curam aliados e esmagam o mal.', primaryAttribute: 'constitution', startingHp: 110, startingEnergy: 80, baseAttributes: { strength: 14, agility: 8, intelligence: 10, charisma: 14, constitution: 16 } },
  { id: 'hunter', name: 'Caçador', description: 'Atiradores implacáveis acompanhados por feras domadas.', primaryAttribute: 'agility', startingHp: 100, startingEnergy: 90, baseAttributes: { strength: 12, agility: 16, intelligence: 10, charisma: 10, constitution: 12 } }
];
