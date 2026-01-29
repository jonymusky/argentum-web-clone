/**
 * Validación y cálculos del servidor
 * El servidor es la autoridad - nunca confiar en datos del cliente
 */

import { Player } from '../Player.js';

// Constantes del juego
export const GAME_CONSTANTS = {
  TILE_SIZE: 32,
  MAX_MOVE_SPEED: 200,           // Pixels por segundo máximo
  MAX_MOVE_DISTANCE: 10,         // Distancia máxima por update (tiles)
  MIN_ATTACK_INTERVAL: 500,      // Mínimo 500ms entre ataques
  BASE_DAMAGE: 5,                // Daño base melee
  BASE_MAGIC_DAMAGE: 8,          // Daño base mágico (más alto)
  STRENGTH_DAMAGE_MULTIPLIER: 0.5,
  INTELLIGENCE_DAMAGE_MULTIPLIER: 0.8, // Inteligencia da más daño mágico
  AGILITY_DODGE_CHANCE: 0.02,    // 2% por punto de agilidad
  MAX_DODGE_CHANCE: 0.30,        // Máximo 30% de evasión
  PVP_DAMAGE_REDUCTION: 0.5,     // 50% menos daño en PvP

  // Regeneración
  HP_REGEN_INTERVAL: 5000,       // Cada 5 segundos
  MANA_REGEN_INTERVAL: 10000,    // Cada 10 segundos (antes 3)
  BASE_HP_REGEN: 2,              // HP base por tick
  BASE_MANA_REGEN: 1,            // Mana base por tick (antes 5) - meditar da +2/seg
  CONSTITUTION_HP_BONUS: 0.3,    // Bonus HP por constitución
  INTELLIGENCE_MANA_BONUS: 0.5,  // Bonus mana por inteligencia
  COMBAT_REGEN_DELAY: 10000,     // 10 segundos sin combate para regenerar

  // Hambre y Sed
  HUNGER_DECAY_INTERVAL: 60000,  // Cada 60 segundos
  THIRST_DECAY_INTERVAL: 45000,  // Cada 45 segundos (sed baja más rápido)
  HUNGER_DECAY_AMOUNT: 2,        // Cuánto baja por tick
  THIRST_DECAY_AMOUNT: 3,        // Sed baja más rápido
  LOW_HUNGER_THRESHOLD: 30,      // Debajo de esto, penalización
  LOW_THIRST_THRESHOLD: 30,
  STARVATION_DAMAGE: 5,          // Daño si hambre/sed = 0
  REGEN_HUNGER_BONUS: 75,        // Encima de esto, bonus a regeneración
};

// Multiplicadores de daño por clase
export const CLASS_MODIFIERS: Record<string, {
  meleeDamage: number;
  magicDamage: number;
  manaRegen: number;
  hpRegen: number;
}> = {
  warrior:   { meleeDamage: 1.3, magicDamage: 0.5, manaRegen: 0.5, hpRegen: 1.2 },
  mage:      { meleeDamage: 0.6, magicDamage: 1.5, manaRegen: 1.5, hpRegen: 0.8 },
  paladin:   { meleeDamage: 1.1, magicDamage: 0.9, manaRegen: 0.9, hpRegen: 1.1 },
  cleric:    { meleeDamage: 0.8, magicDamage: 1.2, manaRegen: 1.3, hpRegen: 1.0 },
  assassin:  { meleeDamage: 1.2, magicDamage: 0.4, manaRegen: 0.6, hpRegen: 0.9 },
  bard:      { meleeDamage: 0.9, magicDamage: 1.0, manaRegen: 1.1, hpRegen: 1.0 },
  druid:     { meleeDamage: 0.7, magicDamage: 1.3, manaRegen: 1.2, hpRegen: 1.1 },
  archer:    { meleeDamage: 1.0, magicDamage: 0.6, manaRegen: 0.7, hpRegen: 1.0 },
};

/**
 * Calcular daño de ataque MELEE basado en stats del atacante
 * El servidor calcula esto, NO el cliente
 */
export function calculateDamage(attacker: Player, target: Player): number {
  const classModifier = CLASS_MODIFIERS[attacker.class] || CLASS_MODIFIERS['warrior'];

  // Daño base + bonus por fuerza
  let damage = GAME_CONSTANTS.BASE_DAMAGE +
    (attacker.strength * GAME_CONSTANTS.STRENGTH_DAMAGE_MULTIPLIER);

  // Multiplicador de clase para melee
  damage *= classModifier.meleeDamage;

  // Bonus por nivel
  damage += Math.floor(attacker.level / 2);

  // Variación aleatoria (±20%)
  const variance = 0.8 + (Math.random() * 0.4);
  damage = Math.floor(damage * variance);

  // Reducción por PvP
  damage = Math.floor(damage * GAME_CONSTANTS.PVP_DAMAGE_REDUCTION);

  // Reducción por constitución del objetivo
  const reduction = Math.min(0.5, target.constitution * 0.01);
  damage = Math.floor(damage * (1 - reduction));

  // Mínimo 1 de daño
  return Math.max(1, damage);
}

/**
 * Calcular daño de ataque MÁGICO (hechizos)
 */
export function calculateMagicDamage(attacker: Player, target: Player, spellPower: number = 10): number {
  const classModifier = CLASS_MODIFIERS[attacker.class] || CLASS_MODIFIERS['warrior'];

  // Daño base mágico + bonus por inteligencia
  let damage = GAME_CONSTANTS.BASE_MAGIC_DAMAGE + spellPower +
    (attacker.intelligence * GAME_CONSTANTS.INTELLIGENCE_DAMAGE_MULTIPLIER);

  // Multiplicador de clase para magia
  damage *= classModifier.magicDamage;

  // Bonus por nivel (mayor para hechizos)
  damage += Math.floor(attacker.level * 0.8);

  // Variación aleatoria (±15%)
  const variance = 0.85 + (Math.random() * 0.3);
  damage = Math.floor(damage * variance);

  // Reducción por PvP
  damage = Math.floor(damage * GAME_CONSTANTS.PVP_DAMAGE_REDUCTION);

  // Resistencia mágica basada en inteligencia del objetivo (menor que física)
  const magicResist = Math.min(0.3, target.intelligence * 0.005);
  damage = Math.floor(damage * (1 - magicResist));

  // Mínimo 1 de daño
  return Math.max(1, damage);
}

/**
 * Calcular regeneración de HP para un jugador
 */
export function calculateHpRegen(player: Player): number {
  const classModifier = CLASS_MODIFIERS[player.class] || CLASS_MODIFIERS['warrior'];

  let regen = GAME_CONSTANTS.BASE_HP_REGEN +
    (player.constitution * GAME_CONSTANTS.CONSTITUTION_HP_BONUS);

  // Multiplicador de clase
  regen *= classModifier.hpRegen;

  // Bonus si hambre está alta
  if (player.hunger >= GAME_CONSTANTS.REGEN_HUNGER_BONUS) {
    regen *= 1.5;
  }
  // Penalización si hambre está baja
  else if (player.hunger < GAME_CONSTANTS.LOW_HUNGER_THRESHOLD) {
    regen *= 0.5;
  }

  // Penalización si sed está baja
  if (player.thirst < GAME_CONSTANTS.LOW_THIRST_THRESHOLD) {
    regen *= 0.5;
  }

  return Math.floor(regen);
}

/**
 * Calcular regeneración de Mana para un jugador
 * Regeneración base muy baja para que meditar valga la pena
 */
export function calculateManaRegen(player: Player): number {
  const classModifier = CLASS_MODIFIERS[player.class] || CLASS_MODIFIERS['warrior'];

  // Regen base mucho más conservador
  // Base 1 + pequeño bonus por inteligencia (máx ~3 mana/tick)
  let regen = GAME_CONSTANTS.BASE_MANA_REGEN +
    (player.intelligence * GAME_CONSTANTS.INTELLIGENCE_MANA_BONUS * 0.1);

  // Multiplicador de clase (magos regeneran más, pero no tanto)
  regen *= classModifier.manaRegen;

  // Penalización si sed está baja (sed afecta más al mana)
  if (player.thirst < GAME_CONSTANTS.LOW_THIRST_THRESHOLD) {
    regen *= 0.3;
  }

  // Cap máximo de regeneración pasiva (sin meditar)
  return Math.min(3, Math.floor(regen));
}

/**
 * Calcular si el objetivo esquiva el ataque
 */
export function calculateDodge(target: Player): boolean {
  const dodgeChance = Math.min(
    GAME_CONSTANTS.MAX_DODGE_CHANCE,
    target.agility * GAME_CONSTANTS.AGILITY_DODGE_CHANCE
  );
  return Math.random() < dodgeChance;
}

/**
 * Validar movimiento del jugador
 * Retorna la posición validada (puede ser diferente si intentó hacer trampa)
 */
export function validateMovement(
  player: Player,
  newX: number,
  newY: number,
  deltaTimeMs: number
): { x: number; y: number; valid: boolean } {
  // Calcular distancia movida
  const dx = newX - player.x;
  const dy = newY - player.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // Calcular distancia máxima permitida basada en tiempo
  const maxDistance = (GAME_CONSTANTS.MAX_MOVE_SPEED * deltaTimeMs) / 1000;
  const maxDistanceTiles = GAME_CONSTANTS.MAX_MOVE_DISTANCE * GAME_CONSTANTS.TILE_SIZE;

  // Verificar si el movimiento es válido
  if (distance > Math.max(maxDistance, maxDistanceTiles)) {
    // Movimiento demasiado rápido - posible teleport hack
    // Permitir solo la distancia máxima en la dirección del movimiento
    if (distance > 0) {
      const ratio = maxDistanceTiles / distance;
      return {
        x: player.x + dx * ratio,
        y: player.y + dy * ratio,
        valid: false
      };
    }
    return { x: player.x, y: player.y, valid: false };
  }

  return { x: newX, y: newY, valid: true };
}

/**
 * Validar que las coordenadas están dentro del mapa
 */
export function validateMapBounds(
  x: number,
  y: number,
  mapWidth: number = 50,
  mapHeight: number = 50,
  borderWidth: number = 2
): boolean {
  const minX = borderWidth * GAME_CONSTANTS.TILE_SIZE;
  const minY = borderWidth * GAME_CONSTANTS.TILE_SIZE;
  const maxX = (mapWidth - borderWidth) * GAME_CONSTANTS.TILE_SIZE;
  const maxY = (mapHeight - borderWidth) * GAME_CONSTANTS.TILE_SIZE;

  return x >= minX && x <= maxX && y >= minY && y <= maxY;
}

/**
 * Sanitizar texto para prevenir XSS
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Validar nombre de jugador
 */
export function validatePlayerName(name: string): { valid: boolean; sanitized: string; error?: string } {
  const trimmed = name.trim();

  if (trimmed.length < 3) {
    return { valid: false, sanitized: '', error: 'Nombre muy corto (mínimo 3 caracteres)' };
  }

  if (trimmed.length > 15) {
    return { valid: false, sanitized: '', error: 'Nombre muy largo (máximo 15 caracteres)' };
  }

  if (!/^[a-zA-Z0-9]+$/.test(trimmed)) {
    return { valid: false, sanitized: '', error: 'Solo letras y números permitidos' };
  }

  // Lista de palabras prohibidas (básica)
  const forbidden = ['admin', 'system', 'sistema', 'gm', 'moderator', 'mod'];
  if (forbidden.some(word => trimmed.toLowerCase().includes(word))) {
    return { valid: false, sanitized: '', error: 'Nombre no permitido' };
  }

  return { valid: true, sanitized: sanitizeText(trimmed) };
}

/**
 * Validar mensaje de chat
 */
export function validateChatMessage(text: string): { valid: boolean; sanitized: string; error?: string } {
  const trimmed = text.trim();

  if (!trimmed) {
    return { valid: false, sanitized: '', error: 'Mensaje vacío' };
  }

  if (trimmed.length > 200) {
    return { valid: false, sanitized: '', error: 'Mensaje muy largo' };
  }

  return { valid: true, sanitized: sanitizeText(trimmed) };
}

/**
 * Verificar distancia entre dos jugadores
 */
export function isInRange(player1: Player, player2: Player, rangeTiles: number = 2): boolean {
  const dx = player1.x - player2.x;
  const dy = player1.y - player2.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance <= rangeTiles * GAME_CONSTANTS.TILE_SIZE;
}
