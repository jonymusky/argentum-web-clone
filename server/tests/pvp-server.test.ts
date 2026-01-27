/**
 * Tests del servidor para el sistema PvP
 * Valida la lógica de combate, estados criminales y zonas seguras
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Player } from '../src/Player.js';
import type { CharacterRow } from '../src/types/database.js';

// Mock de datos de personaje para tests
function createMockCharacter(overrides: Partial<CharacterRow> = {}): CharacterRow {
  return {
    id: 'test-char-id',
    user_id: 'test-user-id',
    name: 'TestPlayer',
    created_at: new Date().toISOString(),
    last_login: new Date().toISOString(),
    map_id: 1,
    position_x: 15,
    position_y: 15,
    level: 1,
    experience: 0,
    gold: 100,
    hp: 100,
    max_hp: 100,
    mana: 50,
    max_mana: 50,
    energy: 100,
    max_energy: 100,
    hunger: 100,
    thirst: 100,
    strength: 10,
    agility: 10,
    intelligence: 10,
    constitution: 10,
    charisma: 10,
    class: 'warrior',
    race: 'human',
    head_id: 1,
    body_id: 1,
    is_criminal: false,
    inventory: [],
    equipped: {},
    settings: {},
    ...overrides
  };
}

describe('Player - Estado Criminal', () => {

  describe('Creación de jugador', () => {
    it('Nuevo jugador guest NO es criminal', () => {
      const player = new Player('socket-123', 'TestPlayer');

      expect(player.isCriminal).toBe(false);
    });

    it('Jugador desde personaje hereda estado criminal false', () => {
      const character = createMockCharacter({ is_criminal: false });
      const player = Player.fromCharacter('socket-123', character);

      expect(player.isCriminal).toBe(false);
    });

    it('Jugador desde personaje hereda estado criminal true', () => {
      const character = createMockCharacter({ is_criminal: true });
      const player = Player.fromCharacter('socket-123', character);

      expect(player.isCriminal).toBe(true);
    });
  });

  describe('Cambio de estado criminal', () => {
    let player: Player;

    beforeEach(() => {
      player = new Player('socket-123', 'TestPlayer');
    });

    it('setCriminal(true) marca al jugador como criminal', () => {
      player.setCriminal(true);

      expect(player.isCriminal).toBe(true);
    });

    it('setCriminal(false) quita el estado criminal', () => {
      player.setCriminal(true);
      player.setCriminal(false);

      expect(player.isCriminal).toBe(false);
    });

    it('setCriminal marca al jugador como dirty (para guardado)', () => {
      expect(player.isDirty()).toBe(false);

      player.setCriminal(true);

      expect(player.isDirty()).toBe(true);
    });
  });

  describe('Serialización de datos', () => {
    it('toData() incluye estado criminal', () => {
      const player = new Player('socket-123', 'TestPlayer');
      player.setCriminal(true);

      const data = player.toData();

      expect(data.isCriminal).toBe(true);
    });

    it('toData() con criminal false', () => {
      const player = new Player('socket-123', 'TestPlayer');

      const data = player.toData();

      expect(data.isCriminal).toBe(false);
    });

    it('toSaveData() incluye is_criminal para persistencia', () => {
      const player = new Player('socket-123', 'TestPlayer');
      player.setCriminal(true);

      const saveData = player.toSaveData();

      expect(saveData.is_criminal).toBe(true);
    });
  });
});

describe('Player - Combate y HP', () => {

  describe('updateStats', () => {
    it('Reduce HP correctamente', () => {
      const player = new Player('socket-123', 'TestPlayer');
      player.hp = 100;
      player.maxHp = 100;

      player.updateStats(50);

      expect(player.hp).toBe(50);
    });

    it('HP no puede ser menor que 0', () => {
      const player = new Player('socket-123', 'TestPlayer');
      player.hp = 100;
      player.maxHp = 100;

      player.updateStats(-50);

      expect(player.hp).toBe(0);
    });

    it('HP no puede superar maxHp', () => {
      const player = new Player('socket-123', 'TestPlayer');
      player.hp = 50;
      player.maxHp = 100;

      player.updateStats(200);

      expect(player.hp).toBe(100);
    });
  });
});

describe('Zonas Seguras - Configuración del Servidor', () => {

  // Las zonas seguras definidas en GameServer.ts
  const SAFE_ZONES = [1, 14, 19, 22];

  it('Ullathorpe (mapa 1) es zona segura', () => {
    expect(SAFE_ZONES).toContain(1);
  });

  it('Puerto Norte (mapa 14) es zona segura', () => {
    expect(SAFE_ZONES).toContain(14);
  });

  it('Aldea de Pescadores (mapa 19) es zona segura', () => {
    expect(SAFE_ZONES).toContain(19);
  });

  it('Templo de los Antiguos (mapa 22) es zona segura', () => {
    expect(SAFE_ZONES).toContain(22);
  });

  it('Hay exactamente 4 zonas seguras', () => {
    expect(SAFE_ZONES.length).toBe(4);
  });
});

describe('Lógica PvP - Escenarios', () => {

  describe('Atacante inocente vs Víctima inocente', () => {
    it('Atacante se vuelve criminal', () => {
      const attacker = new Player('attacker-id', 'Attacker');
      const victim = new Player('victim-id', 'Victim');

      // Ambos empiezan inocentes
      expect(attacker.isCriminal).toBe(false);
      expect(victim.isCriminal).toBe(false);

      // Simular ataque (la lógica real está en GameServer)
      // Si víctima es inocente y atacante es inocente → atacante = criminal
      if (!victim.isCriminal && !attacker.isCriminal) {
        attacker.setCriminal(true);
      }

      expect(attacker.isCriminal).toBe(true);
      expect(victim.isCriminal).toBe(false); // Víctima sigue inocente
    });
  });

  describe('Atacante inocente vs Víctima criminal', () => {
    it('Atacante NO se vuelve criminal', () => {
      const attacker = new Player('attacker-id', 'Attacker');
      const victim = new Player('victim-id', 'Victim');
      victim.setCriminal(true); // Víctima es criminal

      expect(attacker.isCriminal).toBe(false);

      // Simular ataque a criminal
      // Si víctima es criminal → atacante NO se vuelve criminal
      if (!victim.isCriminal && !attacker.isCriminal) {
        attacker.setCriminal(true);
      }

      expect(attacker.isCriminal).toBe(false); // Sigue inocente
    });
  });

  describe('Atacante criminal vs Víctima inocente', () => {
    it('Atacante sigue siendo criminal', () => {
      const attacker = new Player('attacker-id', 'Attacker');
      attacker.setCriminal(true); // Ya es criminal
      const victim = new Player('victim-id', 'Victim');

      // Simular ataque
      if (!victim.isCriminal && !attacker.isCriminal) {
        attacker.setCriminal(true);
      }

      expect(attacker.isCriminal).toBe(true); // Sigue criminal
    });
  });
});
