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
  BASE_DAMAGE: 5,                // Daño base
  STRENGTH_DAMAGE_MULTIPLIER: 0.5,
  AGILITY_DODGE_CHANCE: 0.02,    // 2% por punto de agilidad
  MAX_DODGE_CHANCE: 0.30,        // Máximo 30% de evasión
  PVP_DAMAGE_REDUCTION: 0.5,     // 50% menos daño en PvP
};

/**
 * Calcular daño de ataque basado en stats del atacante
 * El servidor calcula esto, NO el cliente
 */
export function calculateDamage(attacker: Player, target: Player): number {
  // Daño base + bonus por fuerza
  let damage = GAME_CONSTANTS.BASE_DAMAGE +
    (attacker.strength * GAME_CONSTANTS.STRENGTH_DAMAGE_MULTIPLIER);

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
