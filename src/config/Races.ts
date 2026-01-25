// Razas de Argentum Online y sus modificadores de stats

export type RaceId = 'human' | 'elf' | 'dark_elf' | 'dwarf' | 'gnome';

export interface RaceModifiers {
  strength: number;
  agility: number;
  intelligence: number;
  charisma: number;
  constitution: number;
}

export interface RaceDefinition {
  id: RaceId;
  name: string;
  description: string;
  modifiers: RaceModifiers;
}

export const RACES: Record<RaceId, RaceDefinition> = {
  human: {
    id: 'human',
    name: 'Humano',
    description: 'Raza equilibrada, adaptable a cualquier clase. Buena constitución.',
    modifiers: {
      strength: 1,
      agility: 1,
      intelligence: 0,
      charisma: 0,
      constitution: 2
    }
  },
  elf: {
    id: 'elf',
    name: 'Elfo',
    description: 'Ágiles e inteligentes, excelentes para magos y arqueros.',
    modifiers: {
      strength: -1,
      agility: 3,
      intelligence: 2,
      charisma: 2,
      constitution: 1
    }
  },
  dark_elf: {
    id: 'dark_elf',
    name: 'Elfo Oscuro',
    description: 'Fuertes y ágiles pero antisociales. Buenos guerreros o magos oscuros.',
    modifiers: {
      strength: 2,
      agility: 3,
      intelligence: 2,
      charisma: -3,
      constitution: 0
    }
  },
  dwarf: {
    id: 'dwarf',
    name: 'Enano',
    description: 'Muy fuertes y resistentes, pero lentos. Ideales para guerreros.',
    modifiers: {
      strength: 3,
      agility: 0,
      intelligence: -2,
      charisma: -2,
      constitution: 3
    }
  },
  gnome: {
    id: 'gnome',
    name: 'Gnomo',
    description: 'Débiles pero muy ágiles e inteligentes. Excelentes magos.',
    modifiers: {
      strength: -2,
      agility: 3,
      intelligence: 3,
      charisma: 1,
      constitution: 0
    }
  }
};

export const RACE_LIST = Object.values(RACES);

// Sistema de dados para stats iniciales
// Cada stat se tira con 3d6 (3 dados de 6 caras)
export interface DiceRoll {
  dice: number[];  // Resultados individuales de cada dado
  total: number;   // Suma total
}

export interface StatRolls {
  strength: DiceRoll;
  agility: DiceRoll;
  intelligence: DiceRoll;
  charisma: DiceRoll;
  constitution: DiceRoll;
}

export interface FinalStats {
  strength: number;
  agility: number;
  intelligence: number;
  charisma: number;
  constitution: number;
}

/**
 * Tirar un dado de N caras
 */
export function rollDie(sides: number = 6): number {
  return Math.floor(Math.random() * sides) + 1;
}

/**
 * Tirar múltiples dados
 */
export function rollDice(count: number, sides: number = 6): DiceRoll {
  const dice: number[] = [];
  for (let i = 0; i < count; i++) {
    dice.push(rollDie(sides));
  }
  return {
    dice,
    total: dice.reduce((sum, d) => sum + d, 0)
  };
}

/**
 * Tirar stats para un nuevo personaje (3d6 por stat)
 */
export function rollStats(): StatRolls {
  return {
    strength: rollDice(3, 6),
    agility: rollDice(3, 6),
    intelligence: rollDice(3, 6),
    charisma: rollDice(3, 6),
    constitution: rollDice(3, 6)
  };
}

/**
 * Calcular stats finales aplicando modificadores de raza
 * Los stats tienen un mínimo de 1
 */
export function calculateFinalStats(rolls: StatRolls, race: RaceId): FinalStats {
  const modifiers = RACES[race].modifiers;
  return {
    strength: Math.max(1, rolls.strength.total + modifiers.strength),
    agility: Math.max(1, rolls.agility.total + modifiers.agility),
    intelligence: Math.max(1, rolls.intelligence.total + modifiers.intelligence),
    charisma: Math.max(1, rolls.charisma.total + modifiers.charisma),
    constitution: Math.max(1, rolls.constitution.total + modifiers.constitution)
  };
}

/**
 * Calcular HP y Mana base según stats
 */
export function calculateDerivedStats(stats: FinalStats): { maxHp: number; maxMana: number } {
  // HP base = 20 + (constitución * 3)
  const maxHp = 20 + (stats.constitution * 3);
  // Mana base = 10 + (inteligencia * 2)
  const maxMana = 10 + (stats.intelligence * 2);
  return { maxHp, maxMana };
}
