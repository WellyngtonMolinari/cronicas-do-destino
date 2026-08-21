export type AttributeName = 'strength' | 'agility' | 'intelligence' | 'charisma' | 'constitution';

export interface AttributeScores {
  strength: number;     // Força (combate corpo-a-corpo, proezas físicas, quebrar obstáculos)
  agility: number;      // Agilidade (furtividade, reflexos, destreza, evasão)
  intelligence: number; // Inteligência (conhecimento arcano, lógica, perícia técnica, investigação)
  charisma: number;     // Carisma (persuasão, liderança, intimidação, enganação)
  constitution: number; // Vigor (resistência, tolerância a venenos, estamina física)
}

export type EquipmentSlot = 'head' | 'chest' | 'hands' | 'legs' | 'boots' | 'weapon' | 'weapon2h' | 'offhand' | 'quiver' | 'accessory' | 'ring1' | 'ring2' | 'ring';

export interface Item {
  id: string;
  name: string;
  type: 'weapon' | 'armor' | 'consumable' | 'artifact' | 'quest' | 'equipment';
  slot?: EquipmentSlot;
  description: string;
  value: number;
  statsModifier?: {
    hp?: number;
    energy?: number;
    strength?: number;
    agility?: number;
    intelligence?: number;
    charisma?: number;
    constitution?: number;
  };
  bonuses?: {
    attack?: number;
    defense?: number;
    strength?: number;
    agility?: number;
    intelligence?: number;
    charisma?: number;
    constitution?: number;
    maxHp?: number;
    maxEnergy?: number;
  };
  icon?: string;
  quantity?: number;
  equipped?: boolean;
}

export interface StatusEffect {
  id: string;
  name: string;
  description: string;
  type: 'buff' | 'debuff';
  durationTurns?: number;
}

export interface ClassSkill {
  id: string;
  name: string;
  description: string;
  energyCost: number;
  type: 'attack' | 'heal' | 'buff' | 'debuff' | 'utility';
  icon?: string;
}

export interface Character {
  name: string;
  gender?: string;
  race: string;
  charClass: string;
  archetype: string;
  title: string;
  level: number;
  xp: number;
  maxXp: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  gold: number;
  avatarIcon: string;
  attributes: AttributeScores;
  availableAttributePoints: number;
  inventory: Item[];
  statusEffects: StatusEffect[];
  skills?: ClassSkill[];
}

export interface Creature {
  id: string;
  name: string;
  type: string;
  description: string;
  vulnerabilities: string[];
  resistances: string[];
  threatLevel: string;
  lore: string;
  encounters: number;
}

export interface Faction {
  name: string;
  description: string;
  reputation: number; // -100 (Inimigo Jurado) to +100 (Aliado Exaltado)
}

export interface CampaignSetting {
  id: string;
  title: string;
  genre: string;
  description: string;
  themeColor: string;
  accentColor: string;
  icon: string;
  bannerDescription: string;
  initialScenario: string;
  difficulty: 'Normal' | 'Desafiador' | 'Hardcore';
  factions: Faction[];
  suggestedArchetypes: {
    name: string;
    description: string;
    primaryAttribute: AttributeName;
    startingItem: string;
    avatarIcon: string;
  }[];
}

export interface SkillRequirement {
  attribute: AttributeName;
  dc: number; // Difficulty Class (e.g. 10, 12, 15)
}

export interface Choice {
  id: string;
  text: string;
  type: 'action' | 'dialogue' | 'magic' | 'stealth' | 'combat' | 'custom';
  riskLevel?: 'safe' | 'moderate' | 'high' | 'deadly';
  requiredSkill?: SkillRequirement;
  consequenceHint?: string;
}

export interface DiceRollResult {
  attribute: AttributeName;
  roll: number;        // d20 natural (1-20)
  modifier: number;    // Attribute modifier
  total: number;       // roll + modifier
  dc: number;          // Target difficulty
  success: boolean;
  critical: boolean;   // Natural 20 or Natural 1
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'completed' | 'failed';
  reward?: string;
}

export interface NPC {
  id: string;
  name: string;
  role: string;
  attitude: 'allied' | 'friendly' | 'neutral' | 'wary' | 'hostile';
  affinity?: number;
  note: string;
}

export interface NarrativeTurn {
  id: string;
  turnNumber: number;
  playerAction?: string;
  diceRollResult?: DiceRollResult;
  narration: string;
  location: string;
  timeOfDay?: string;
  weather?: string;
  impactSummary?: string[];
  choices: Choice[];
  hpDelta?: number;
  energyDelta?: number;
  goldDelta?: number;
  xpGained?: number;
  itemsGained?: Item[];
  itemsLost?: string[];
  questsUpdated?: Quest[];
  creaturesEncountered?: Creature[];
  reputationChanges?: { faction: string; delta: number; current: number }[];
  npcsMet?: NPC[];
  combatUpdate?: {
    inCombat: boolean;
    activeEnemies: EnemyState[];
  };
  timestamp: number;
}

export interface EnemyState {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  statusEffects: string[];
  threatLevel: string;
}

export interface WorldState {
  location: string;
  tensionLevel: number; // 1 (Calmo) to 10 (Crise Absoluta)
  factions: Faction[];
  activeEffects: string[];
  timelineLog: { turn: number; event: string }[];
  inCombat?: boolean;
  activeEnemies?: EnemyState[];
}

export interface GameSession {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  setting: CampaignSetting;
  character: Character;
  worldState: WorldState;
  turnHistory: NarrativeTurn[];
  quests: Quest[];
  npcs: NPC[];
  bestiary: Creature[];
  isGameOver: boolean;
  gameOverReason?: string;
}
