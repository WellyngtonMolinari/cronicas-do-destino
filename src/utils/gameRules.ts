import { AttributeName, AttributeScores, Character, DiceRollResult, Item } from '../types';

export function getAttributeModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function formatModifier(mod: number): string {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export function getAttributeLabel(attr: AttributeName): string {
  const map: Record<AttributeName, string> = {
    strength: 'Força (FOR)',
    agility: 'Agilidade (AGI)',
    intelligence: 'Inteligência (INT)',
    charisma: 'Carisma (CAR)',
    constitution: 'Vigor (VIG)'
  };
  return map[attr] || attr;
}

export function calculateTotalStats(character: Character) {
  // Base stats
  const stats = {
    attack: getAttributeModifier(character.attributes.strength || 10) + getAttributeModifier(character.attributes.agility || 10), // Base calc
    defense: getAttributeModifier(character.attributes.constitution || 10),
    maxHp: character.maxHp,
    maxEnergy: character.maxEnergy,
    attributes: { ...character.attributes }
  };

  // Add equipment bonuses
  const equippedItems = character.inventory.filter(i => i.equipped);
  equippedItems.forEach(item => {
    if (item.bonuses) {
      if (item.bonuses.attack) stats.attack += item.bonuses.attack;
      if (item.bonuses.defense) stats.defense += item.bonuses.defense;
      if (item.bonuses.maxHp) stats.maxHp += item.bonuses.maxHp;
      if (item.bonuses.maxEnergy) stats.maxEnergy += item.bonuses.maxEnergy;
      if (item.bonuses.strength) stats.attributes.strength += item.bonuses.strength;
      if (item.bonuses.agility) stats.attributes.agility += item.bonuses.agility;
      if (item.bonuses.intelligence) stats.attributes.intelligence += item.bonuses.intelligence;
      if (item.bonuses.charisma) stats.attributes.charisma += item.bonuses.charisma;
      if (item.bonuses.constitution) stats.attributes.constitution += item.bonuses.constitution;
    }
  });

  return stats;
}

export function rollD20Check(
  attribute: AttributeName,
  attributes: AttributeScores,
  dc: number
): DiceRollResult {
  const roll = Math.floor(Math.random() * 20) + 1; // 1 to 20
  const modifier = getAttributeModifier(attributes[attribute] || 10);
  const total = roll + modifier;
  const critical = roll === 20 || roll === 1;
  const success = roll === 20 ? true : roll === 1 ? false : total >= dc;

  return {
    attribute,
    roll,
    modifier,
    total,
    dc,
    success,
    critical
  };
}

export function calculateLevelUp(character: Character, xpGained: number): { updatedChar: Character; didLevelUp: boolean } {
  let xp = character.xp + xpGained;
  let level = character.level;
  let maxXp = character.maxXp;
  let maxHp = character.maxHp;
  let maxEnergy = character.maxEnergy;
  let hp = character.hp;
  let energy = character.energy;
  let availableAttributePoints = character.availableAttributePoints || 0;
  let didLevelUp = false;

  while (xp >= maxXp) {
    xp -= maxXp;
    level += 1;
    maxXp = Math.round(maxXp * 1.5);
    maxHp += 15;
    maxEnergy += 10;
    hp = maxHp; // Full heal on level up
    energy = maxEnergy;
    availableAttributePoints += 2; // 2 points per level up
    didLevelUp = true;
  }

  return {
    updatedChar: {
      ...character,
      level,
      xp,
      maxXp,
      maxHp,
      maxEnergy,
      hp,
      energy,
      availableAttributePoints
    },
    didLevelUp
  };
}

// Text-to-Speech synthesis for narrations
export class SpeechNarrator {
  private static synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private static currentUtterance: SpeechSynthesisUtterance | null = null;
  public static isSpeaking = false;

  static speak(text: string, onEnd?: () => void) {
    if (!this.synth) return;
    this.stop();

    // Strip markdown formatting for cleaner speech output
    const cleanText = text
      .replace(/#{1,6}\s?/g, '')
      .replace(/\*\*|\*|__|_/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/>\s?/g, '')
      .replace(/`{1,3}[^`]*`{1,3}/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.0;
    utterance.pitch = 0.95;

    utterance.onstart = () => {
      this.isSpeaking = true;
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  static stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.currentUtterance = null;
    }
  }

  static toggle(text: string, onEnd?: () => void): boolean {
    if (this.isSpeaking) {
      this.stop();
      return false;
    } else {
      this.speak(text, onEnd);
      return true;
    }
  }
}
