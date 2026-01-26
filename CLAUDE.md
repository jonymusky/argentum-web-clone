# Argentum Online Web Clone

Clon web del clásico MMORPG argentino Argentum Online, construido con Phaser 3, TypeScript y Vite.

## Comandos

```bash
pnpm install       # Instalar dependencias
pnpm dev           # Servidor de desarrollo con hot reload
pnpm build         # Build de producción
pnpm preview       # Preview del build de producción
pnpm test          # Ejecutar tests (watch mode)
pnpm test:run      # Ejecutar todos los tests una vez
pnpm test:maps     # Validar definiciones de mapas
pnpm test:pvp      # Tests del sistema PvP
pnpm server:test   # Tests del servidor
```

## Arquitectura

### Stack Tecnológico
- **Phaser 3**: Motor de juegos 2D
- **TypeScript**: Tipado estático
- **Vite**: Bundler y dev server

### Resolución y Renderizado
- Resolución base: 1024x768 (escalable)
- Renderizado: Canvas con pixel art
- Vista: Top-down con zoom ajustable

### Estructura de Escenas
```
scenes/
├── BootScene.ts      # Carga de assets, barra de progreso
├── GameScene.ts      # Mundo del juego principal
└── UIScene.ts        # HUD overlay (vida, mana, inventario)
```

### Componentes de UI
```
ui/components/
├── StatBar.ts        # Barras de HP, Mana, Energía, etc.
├── InventoryGrid.ts  # Grid de inventario con slots
├── MiniMap.ts        # Minimapa con posición del jugador
├── ChatBox.ts        # Sistema de chat con colores
└── ActionButton.ts   # Botones de acción reutilizables
```

### Estructura Completa
```
src/
├── config/
│   ├── GameConfig.ts      # Configuración global del juego
│   └── MapDefinitions.ts  # Definiciones de todos los mapas
├── scenes/
│   ├── BootScene.ts       # Carga de assets
│   ├── GameScene.ts       # Lógica principal del juego
│   └── UIScene.ts         # Interface de usuario
├── ui/components/         # Componentes reutilizables de UI
└── main.ts                # Entry point

tests/
├── map-definitions.test.ts  # Validación de mapas (vitest)
└── *.spec.ts                # Tests E2E (playwright)

server/                    # Servidor WebSocket (futuro)
public/assets/             # Assets del juego
```

### Sistema de Assets
Los assets se cargan mediante un manifest JSON (`public/assets/assets.json`):
- BootScene lee el manifest
- Carga dinámicamente todos los assets definidos
- Genera placeholders si los assets no existen
- Transiciona a GameScene cuando completa

## Características Implementadas

### Fase 1 - MVP ✅
- [x] Renderizado de mapa con tiles
- [x] Personaje con movimiento
- [x] Movimiento con teclado (WASD o flechas)
- [x] Cámara que sigue al jugador
- [x] Nombres sobre personajes y NPCs

### Fase 2 - Core Gameplay ✅
- [x] Sistema de tiles con variaciones
- [x] NPCs estáticos con nombres
- [x] Sistema de chat básico
- [x] Inventario con grid de 20 slots
- [x] Barras de estado (HP, Mana, Energía, Hambre, Sed)
- [x] Minimapa funcional
- [x] Panel lateral estilo Argentum
- [x] Botones de acción (Map, Friends, Group, etc.)
- [x] Coordenadas del mapa
- [x] FPS counter

### Fase 3 - Decoraciones ✅
- [x] Fuente animada con agua
- [x] Árboles con animación de balanceo
- [x] Edificios con carteles (Herrería, Tienda, Taberna)
- [x] Caminos en el mapa

### Fase 4 - Audio ✅
- [x] Sistema de audio con AudioManager
- [x] Música por mapa (cambia automáticamente)
- [x] Música procedural como fallback (sin archivos MP3)
- [x] Estilos musicales: town, forest, dungeon, ocean, mountain, combat
- [x] SFX de combate procedurales (attack, hit, damage, death)
- [x] SFX de level up y hechizos
- [x] Control de volumen y mute

### Próximos Pasos
- [ ] Conexión WebSocket al servidor
- [ ] Sistema de combate
- [ ] Sistema de hechizos
- [ ] Sistema de clases
- [ ] Cargar assets reales del Argentum

## Recursos del Argentum Original

Los assets originales están disponibles en:
- https://github.com/ao-org/Recursos/tree/master

### Estructura de Recursos
- `/Graficos/` - Sprites numerados (1.png, 2.png, etc.)
- `/interface/` - Elementos de UI en BMP
- `/Dat/` - Archivos de definición (obj.dat, npcs.dat, etc.)
- `/Mapas/` - Archivos de mapas
- `/wav/`, `/Mp3/` - Audio

## Configuración del Juego

La configuración centralizada está en `src/config/GameConfig.ts`:

```typescript
GAME_CONFIG = {
  WIDTH: 1024,
  HEIGHT: 768,
  TILE_SIZE: 32,
  UI: {
    SIDEBAR_WIDTH: 220,
    CHAT_HEIGHT: 150,
    INVENTORY_SLOTS: 20,
    SLOT_SIZE: 36
  },
  PLAYER: {
    SPEED: 150,
    MAX_HP: 100,
    MAX_MANA: 50
  }
}
```

## Patrones de Diseño

### Comunicación entre Escenas
```typescript
// GameScene emite eventos
this.events.emit('player:position', { x, y });

// UIScene escucha eventos
gameScene.events.on('player:position', (data) => {
  this.miniMap.updatePlayerPosition(data.x, data.y);
});
```

### Componentes de UI Reutilizables
```typescript
// Crear barra de estado
const hpBar = new StatBar(this, {
  x: 100, y: 50,
  width: 80, height: 14,
  fillColor: 0xff0000,
  showText: true
});
hpBar.setValue(75, 100); // 75/100 HP
```

### Registry para Estado Global
```typescript
this.registry.set('playerStats', { hp: 100, mana: 50 });
this.registry.get('playerStats');
```

## Testing

### Tests Unitarios (Vitest)
```bash
npm run test        # Watch mode
npm run test:maps   # Validar mapas una vez
```

Los tests de mapas (`tests/map-definitions.test.ts`) validan automáticamente:
- **Spawn positions**: No deben caer en zonas de salida (evita teleport loops)
- **Límites del mapa**: Spawns, NPCs y enemigos dentro del área jugable
- **Conexiones bidireccionales**: Si A→B existe, B→A también debe existir
- **Mapas destino existentes**: Los IDs de destino deben ser válidos

**IMPORTANTE**: Ejecutar `npm run test:maps` después de modificar `MapDefinitions.ts`.

### Tests E2E (Playwright)
- Exponer `window.__TEST__` para testing determinístico

```typescript
window.__TEST__ = {
  ready: true,
  state: () => ({ player: { x, y }, scene: 'GameScene' }),
  commands: {
    movePlayer: (x, y) => player.setPosition(x, y)
  }
};
```

## Sistema de Audio

### Arquitectura
```
src/audio/
├── AudioManager.ts     # Gestión principal de audio
├── ProceduralMusic.ts  # Música generada proceduralmente
├── MidiPlayer.ts       # Reproductor MIDI (opcional)
└── index.ts            # Exports
```

### Música por Mapa
Cada mapa tiene un track asignado en `MAP_MUSIC` (AudioManager.ts):
```typescript
export const MAP_MUSIC: Record<number, number> = {
  1: 4,   // Ullathorpe (town)
  6: 10,  // Montañas del Norte (mountain)
  12: 18, // Pico Nevado (dungeon)
  // ...
};
```

### Estilos Procedurales
Si no hay archivos MP3, se genera música proceduralmente:
| Estilo | Uso | Características |
|--------|-----|-----------------|
| town | Ciudades | Mayor, tempo medio, alegre |
| forest | Bosques | Dórica, melódica, natural |
| dungeon | Mazmorras | Frigia, oscura, tensa |
| ocean | Costa/Mar | Pentatónica, fluida |
| mountain | Montañas | Menor, épica, grave |
| combat | Combate | Menor, rápida, intensa |

### Efectos de Sonido (SFX)
SFX procedurales implementados:
- `attack` - Golpe del jugador
- `hit` - Impacto en enemigo
- `player_hit` - Jugador recibe daño
- `enemy_death` - Muerte de enemigo
- `player_death` - Muerte del jugador
- `level_up` - Subir de nivel
- `spell` - Lanzar hechizo

### Agregar Archivos de Audio
1. Colocar MP3/OGG en `public/assets/music/` con nombre `{trackId}.mp3`
2. Para SFX: colocar en `public/assets/sfx/` y cargar en BootScene
3. El sistema usa fallback procedural si no encuentra archivos

### Uso en Código
```typescript
// Reproducir música de mapa
this.audioManager?.playMapMusic(mapId);

// Reproducir efecto de sonido
this.audioManager?.playSFX('attack');

// Control de volumen
this.audioManager?.setMusicVolume(0.5);
this.audioManager?.setSFXVolume(0.7);
this.audioManager?.toggleMute();
```

## Sistema de Mapas

### Archivo de Definiciones
Las definiciones de mapas están en `src/config/MapDefinitions.ts`.

### Estructura de un Mapa
```typescript
{
  id: number,              // ID único del mapa
  name: string,            // Nombre interno (snake_case)
  displayName: string,     // Nombre visible al jugador
  width: number,           // Ancho en tiles
  height: number,          // Alto en tiles
  waterBorderWidth: number, // Tiles de agua en los bordes
  defaultSpawn: { x, y },  // Spawn por defecto
  dangerLevel: 1-5,        // Nivel de peligro
  exits: MapExit[],        // Salidas a otros mapas
  npcs: NPC[],             // NPCs del mapa
  enemies: Enemy[],        // Enemigos del mapa
  items: Item[],           // Items en el suelo
  decorations: Decoration[] // Decoraciones visuales
}
```

### Agregar un Nuevo Mapa

1. **Definir el mapa** en `MAP_DEFINITIONS` con un ID único
2. **Calcular área jugable**:
   - `minX/minY = waterBorderWidth + 1`
   - `maxX = width - waterBorderWidth - 1`
   - `maxY = height - waterBorderWidth - 1`
3. **Configurar salidas** con `spawnPosition` DENTRO del área jugable del mapa destino
4. **Agregar salida de retorno** en el mapa destino (conexión bidireccional)
5. **Ejecutar tests**: `npm run test:maps`

### Configurar Salidas (Exits)
```typescript
{
  direction: 'north' | 'south' | 'east' | 'west',
  destinationMapId: number,
  tileRange: { start: number, end: number }, // Rango de tiles del borde
  spawnPosition: { x: number, y: number }    // Donde aparece el jugador en destino
}
```

### Zonas de Transición
Las salidas se activan cuando el jugador entra en estas zonas:
- **north**: `tileY <= waterBorderWidth` y `tileX` en `tileRange`
- **south**: `tileY >= height - waterBorderWidth - 1` y `tileX` en `tileRange`
- **east**: `tileX >= width - waterBorderWidth - 1` y `tileY` en `tileRange`
- **west**: `tileX <= waterBorderWidth` y `tileY` en `tileRange`

### Errores Comunes a Evitar

| Error | Consecuencia | Solución |
|-------|--------------|----------|
| `spawnPosition` en zona de salida del mapa destino | Teleport loop (jugador vuelve inmediatamente) | Calcular área segura: spawn Y debe ser < `maxY` para salidas norte |
| `spawnPosition` fuera del área jugable | Jugador aparece en el agua/borde | Respetar límites: `waterBorderWidth + 1` a `dimension - waterBorderWidth - 1` |
| Falta salida de retorno | Jugador queda atrapado | Siempre crear conexiones bidireccionales |
| NPC/Enemigo fuera de límites | Entidad en zona no accesible | Verificar coordenadas contra área jugable |

### Ejemplo: Conexión Bidireccional
```typescript
// Mapa 1 (50x40, waterBorder=2) salida norte a Mapa 2
// Área jugable Mapa 1: x[3,47], y[3,36]
// Área jugable Mapa 2 (45x35, waterBorder=2): x[3,42], y[3,31]

// En Mapa 1:
exits: [{
  direction: 'north',
  destinationMapId: 2,
  tileRange: { start: 20, end: 25 },
  spawnPosition: { x: 22, y: 29 }  // y=29 < 31 (maxY de Mapa 2), SEGURO
}]

// En Mapa 2:
exits: [{
  direction: 'south',
  destinationMapId: 1,
  tileRange: { start: 20, end: 25 },
  spawnPosition: { x: 22, y: 5 }   // y=5 > 3 (minY de Mapa 1), SEGURO
}]
```

## Workflow de Desarrollo

### Antes de empezar
```bash
npm install
npm run dev        # Levantar servidor de desarrollo
```

### Ciclo de desarrollo
1. Hacer cambios en el código
2. Probar en el navegador (hot reload)
3. Si modificaste mapas: `npm run test:maps`
4. Verificar que no hay errores de TypeScript: `npm run build`

### Agregar nueva funcionalidad
1. Identificar la escena correcta (GameScene, UIScene, BootScene)
2. Usar eventos para comunicar entre escenas
3. Agregar tests si es lógica crítica
4. Documentar en este archivo si es un sistema nuevo

### Debugging
- Abrir DevTools del navegador (F12)
- GameScene expone estado via `window.__TEST__`
- Usar `this.events.emit('chat:message', { text: 'debug', color: '#ff0' })` para logs en pantalla

## Convenciones

- Usar nombres descriptivos en inglés para código
- Comentarios pueden ser en español
- Commits en español (proyecto argentino)
- Componentes de UI en `src/ui/components/`
- Configuración en `src/config/`
- **Siempre ejecutar `npm run test:maps` después de modificar mapas**
- Preferir editar archivos existentes sobre crear nuevos
