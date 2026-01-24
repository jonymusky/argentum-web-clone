/**
 * Tests de validación para las definiciones de mapas
 * Previene bugs como spawn positions dentro de zonas de salida
 */

import { describe, it, expect } from 'vitest';
import {
  MAP_DEFINITIONS,
  getMapDefinition,
  findExitAtPosition,
  type MapDefinition,
  type MapExit
} from '../src/config/MapDefinitions';

// Helper para obtener el nombre completo de un mapa para mensajes de error
function getMapDisplayName(mapId: number): string {
  const map = getMapDefinition(mapId);
  return map ? `${map.displayName} (id: ${mapId})` : `Mapa desconocido (id: ${mapId})`;
}

// Helper para calcular los límites jugables de un mapa
function getPlayableBounds(map: MapDefinition) {
  const border = map.waterBorderWidth;
  return {
    minX: border + 1,
    maxX: map.width - border - 1,
    minY: border + 1,
    maxY: map.height - border - 1
  };
}

describe('MapDefinitions - Validaciones de Integridad', () => {

  describe('Spawn positions no deben estar en zonas de salida', () => {
    // Este test previene el bug donde el jugador aparece en una zona de transición
    // y es inmediatamente enviado de vuelta al mapa anterior

    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const sourceMap of allMaps) {
      for (const exit of sourceMap.exits) {
        const destMap = getMapDefinition(exit.destinationMapId);
        if (!destMap) continue;

        it(`${sourceMap.displayName} → ${destMap.displayName}: spawn no debe activar salida inmediata`, () => {
          const { x, y } = exit.spawnPosition;

          // Verificar si el spawn position activa alguna salida del mapa destino
          const triggeredExit = findExitAtPosition(destMap, x, y);

          expect(
            triggeredExit,
            `El jugador aparece en (${x}, ${y}) en "${destMap.displayName}" ` +
            `pero esa posición activa la salida hacia "${getMapDisplayName(triggeredExit?.destinationMapId ?? -1)}". ` +
            `Ajustar spawnPosition para que esté fuera de las zonas de salida.`
          ).toBeUndefined();
        });
      }
    }
  });

  describe('Spawn positions deben estar dentro del área jugable', () => {
    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const sourceMap of allMaps) {
      for (const exit of sourceMap.exits) {
        const destMap = getMapDefinition(exit.destinationMapId);
        if (!destMap) continue;

        it(`${sourceMap.displayName} → ${destMap.displayName}: spawn dentro de límites`, () => {
          const { x, y } = exit.spawnPosition;
          const bounds = getPlayableBounds(destMap);

          expect(
            x >= bounds.minX && x <= bounds.maxX,
            `spawnPosition.x (${x}) está fuera del área jugable [${bounds.minX}, ${bounds.maxX}] en "${destMap.displayName}"`
          ).toBe(true);

          expect(
            y >= bounds.minY && y <= bounds.maxY,
            `spawnPosition.y (${y}) está fuera del área jugable [${bounds.minY}, ${bounds.maxY}] en "${destMap.displayName}"`
          ).toBe(true);
        });
      }
    }
  });

  describe('Mapas destino deben existir', () => {
    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const map of allMaps) {
      for (const exit of map.exits) {
        it(`${map.displayName}: salida ${exit.direction} apunta a mapa existente`, () => {
          const destMap = getMapDefinition(exit.destinationMapId);

          expect(
            destMap,
            `La salida ${exit.direction} de "${map.displayName}" apunta al mapa ${exit.destinationMapId} que no existe`
          ).toBeDefined();
        });
      }
    }
  });

  describe('Rangos de tiles deben estar dentro del mapa', () => {
    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const map of allMaps) {
      for (const exit of map.exits) {
        it(`${map.displayName}: rango de salida ${exit.direction} es válido`, () => {
          const { direction, tileRange } = exit;
          const maxCoord = direction === 'north' || direction === 'south'
            ? map.width
            : map.height;

          expect(
            tileRange.start >= 0,
            `tileRange.start (${tileRange.start}) no puede ser negativo`
          ).toBe(true);

          expect(
            tileRange.end < maxCoord,
            `tileRange.end (${tileRange.end}) excede el límite del mapa (${maxCoord - 1})`
          ).toBe(true);

          expect(
            tileRange.start <= tileRange.end,
            `tileRange.start (${tileRange.start}) debe ser <= tileRange.end (${tileRange.end})`
          ).toBe(true);
        });
      }
    }
  });

  describe('Conexiones bidireccionales', () => {
    // Advertencia: verifica que si A→B existe, B→A también existe
    const allMaps = Object.values(MAP_DEFINITIONS);
    const oppositeDirection: Record<string, string> = {
      north: 'south',
      south: 'north',
      east: 'west',
      west: 'east'
    };

    for (const sourceMap of allMaps) {
      for (const exit of sourceMap.exits) {
        const destMap = getMapDefinition(exit.destinationMapId);
        if (!destMap) continue;

        it(`${sourceMap.displayName} ↔ ${destMap.displayName}: conexión bidireccional`, () => {
          const expectedDirection = oppositeDirection[exit.direction];
          const returnExit = destMap.exits.find(
            e => e.destinationMapId === sourceMap.id && e.direction === expectedDirection
          );

          expect(
            returnExit,
            `"${sourceMap.displayName}" tiene salida ${exit.direction} hacia "${destMap.displayName}", ` +
            `pero no hay salida ${expectedDirection} de vuelta`
          ).toBeDefined();
        });
      }
    }
  });

  describe('Default spawn debe estar en área jugable', () => {
    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const map of allMaps) {
      it(`${map.displayName}: defaultSpawn dentro de límites`, () => {
        const { x, y } = map.defaultSpawn;
        const bounds = getPlayableBounds(map);

        expect(
          x >= bounds.minX && x <= bounds.maxX,
          `defaultSpawn.x (${x}) está fuera del área jugable [${bounds.minX}, ${bounds.maxX}]`
        ).toBe(true);

        expect(
          y >= bounds.minY && y <= bounds.maxY,
          `defaultSpawn.y (${y}) está fuera del área jugable [${bounds.minY}, ${bounds.maxY}]`
        ).toBe(true);
      });
    }
  });

  describe('NPCs deben estar en área jugable', () => {
    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const map of allMaps) {
      if (!map.npcs || map.npcs.length === 0) continue;

      for (const npc of map.npcs) {
        it(`${map.displayName}: NPC "${npc.name}" dentro de límites`, () => {
          const bounds = getPlayableBounds(map);

          expect(
            npc.x >= bounds.minX && npc.x <= bounds.maxX,
            `NPC "${npc.name}" x (${npc.x}) está fuera del área jugable [${bounds.minX}, ${bounds.maxX}]`
          ).toBe(true);

          expect(
            npc.y >= bounds.minY && npc.y <= bounds.maxY,
            `NPC "${npc.name}" y (${npc.y}) está fuera del área jugable [${bounds.minY}, ${bounds.maxY}]`
          ).toBe(true);
        });
      }
    }
  });

  describe('Enemigos deben estar en área jugable', () => {
    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const map of allMaps) {
      if (!map.enemies || map.enemies.length === 0) continue;

      for (const enemy of map.enemies) {
        it(`${map.displayName}: Enemigo "${enemy.name}" dentro de límites`, () => {
          const bounds = getPlayableBounds(map);

          expect(
            enemy.x >= bounds.minX && enemy.x <= bounds.maxX,
            `Enemigo "${enemy.name}" x (${enemy.x}) está fuera del área jugable [${bounds.minX}, ${bounds.maxX}]`
          ).toBe(true);

          expect(
            enemy.y >= bounds.minY && enemy.y <= bounds.maxY,
            `Enemigo "${enemy.name}" y (${enemy.y}) está fuera del área jugable [${bounds.minY}, ${bounds.maxY}]`
          ).toBe(true);
        });
      }
    }
  });
});
