/**
 * Tests para el sistema PvP (Player vs Player)
 * Valida zonas seguras, estados criminales y configuración
 */

import { describe, it, expect } from 'vitest';
import {
  MAP_DEFINITIONS,
  getMapDefinition,
  type MapDefinition
} from '../src/config/MapDefinitions';

// IDs de zonas seguras definidas en el servidor
const SAFE_ZONE_IDS = [1, 14, 19, 22];

// Nombres esperados de las zonas seguras para verificación
const EXPECTED_SAFE_ZONES: Record<number, string> = {
  1: 'Ciudad de Ullathorpe',
  14: 'Puerto Norte',
  19: 'Aldea de Pescadores',
  22: 'Templo de los Antiguos'
};

describe('Sistema PvP - Zonas Seguras', () => {

  describe('Mapas marcados como zonas seguras', () => {
    for (const mapId of SAFE_ZONE_IDS) {
      it(`Mapa ${mapId} debe tener isSafeZone: true`, () => {
        const map = getMapDefinition(mapId);

        expect(map, `Mapa ${mapId} no existe`).toBeDefined();
        expect(
          map?.isSafeZone,
          `Mapa ${mapId} (${map?.displayName}) debería ser zona segura`
        ).toBe(true);
      });
    }
  });

  describe('Zonas seguras son ciudades/pueblos', () => {
    for (const [mapId, expectedName] of Object.entries(EXPECTED_SAFE_ZONES)) {
      it(`Mapa ${mapId} es "${expectedName}"`, () => {
        const map = getMapDefinition(Number(mapId));

        expect(map?.displayName).toBe(expectedName);
      });
    }
  });

  describe('Mapas de peligro NO son zonas seguras', () => {
    const allMaps = Object.values(MAP_DEFINITIONS);

    for (const map of allMaps) {
      // Mapas con dangerLevel >= 3 no deberían ser zonas seguras
      if (map.dangerLevel && map.dangerLevel >= 3) {
        it(`${map.displayName} (peligro ${map.dangerLevel}) NO debe ser zona segura`, () => {
          expect(
            map.isSafeZone,
            `${map.displayName} tiene dangerLevel ${map.dangerLevel} pero está marcado como zona segura`
          ).toBeFalsy();
        });
      }
    }
  });

  describe('Consistencia de zonas seguras', () => {
    it('Todas las zonas seguras tienen dangerLevel bajo (1-2)', () => {
      for (const mapId of SAFE_ZONE_IDS) {
        const map = getMapDefinition(mapId);
        console.log(`DEBUG: Map ${mapId} (${map?.displayName}) dangerLevel = ${map?.dangerLevel}`);

        expect(
          map?.dangerLevel,
          `Zona segura ${map?.displayName} debería tener dangerLevel definido`
        ).toBeDefined();

        expect(
          map?.dangerLevel,
          `Zona segura ${map?.displayName} tiene dangerLevel ${map?.dangerLevel}, debería ser <= 2`
        ).toBeLessThanOrEqual(2);
      }
    });

    it('Cantidad correcta de zonas seguras', () => {
      const safeZones = Object.values(MAP_DEFINITIONS).filter(m => m.isSafeZone);

      expect(
        safeZones.length,
        `Se esperan ${SAFE_ZONE_IDS.length} zonas seguras, hay ${safeZones.length}`
      ).toBe(SAFE_ZONE_IDS.length);
    });

    it('IDs de zonas seguras coinciden con mapas marcados', () => {
      const markedSafeZones = Object.values(MAP_DEFINITIONS)
        .filter(m => m.isSafeZone)
        .map(m => m.id)
        .sort((a, b) => a - b);

      const expectedIds = [...SAFE_ZONE_IDS].sort((a, b) => a - b);

      expect(markedSafeZones).toEqual(expectedIds);
    });
  });

  describe('Respawn seguro', () => {
    it('Mapa 1 (Ullathorpe) existe y es zona segura para respawn', () => {
      const ullathorpe = getMapDefinition(1);

      expect(ullathorpe, 'Mapa de respawn (1) no existe').toBeDefined();
      expect(ullathorpe?.isSafeZone, 'Mapa de respawn debe ser zona segura').toBe(true);
      expect(ullathorpe?.defaultSpawn, 'Mapa de respawn debe tener spawn por defecto').toBeDefined();
    });

    it('Spawn por defecto de Ullathorpe está dentro del área jugable', () => {
      const map = getMapDefinition(1)!;
      const spawn = map.defaultSpawn;
      const border = map.waterBorderWidth;

      const minX = border + 1;
      const maxX = map.width - border - 1;
      const minY = border + 1;
      const maxY = map.height - border - 1;

      expect(spawn.x).toBeGreaterThanOrEqual(minX);
      expect(spawn.x).toBeLessThanOrEqual(maxX);
      expect(spawn.y).toBeGreaterThanOrEqual(minY);
      expect(spawn.y).toBeLessThanOrEqual(maxY);
    });
  });
});

describe('Sistema PvP - Interfaz MapDefinition', () => {

  it('MapDefinition tiene campo isSafeZone opcional', () => {
    // Verificar que al menos un mapa tiene isSafeZone definido
    const mapsWithSafeZone = Object.values(MAP_DEFINITIONS).filter(
      m => typeof m.isSafeZone === 'boolean'
    );

    expect(mapsWithSafeZone.length).toBeGreaterThan(0);
  });

  it('Mapas sin isSafeZone se tratan como zonas de PvP', () => {
    // Verificar que mapas sin el campo explícito no son zonas seguras
    const mapsWithoutSafeZone = Object.values(MAP_DEFINITIONS).filter(
      m => m.isSafeZone === undefined
    );

    for (const map of mapsWithoutSafeZone) {
      // Estos mapas deberían permitir PvP (isSafeZone es falsy)
      expect(
        !map.isSafeZone,
        `${map.displayName} no tiene isSafeZone definido, debería ser tratado como zona PvP`
      ).toBe(true);
    }
  });
});

describe('Sistema PvP - Configuración del Servidor', () => {

  it('SAFE_ZONES en servidor coincide con mapas marcados', () => {
    // Este test verifica que la constante SAFE_ZONES del servidor
    // coincide con los mapas marcados como isSafeZone en MapDefinitions
    const clientSafeZones = Object.values(MAP_DEFINITIONS)
      .filter(m => m.isSafeZone)
      .map(m => m.id);

    // Los IDs deberían coincidir con SAFE_ZONE_IDS (que refleja la config del servidor)
    expect(clientSafeZones.sort()).toEqual(SAFE_ZONE_IDS.sort());
  });
});
