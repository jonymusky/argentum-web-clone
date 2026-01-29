import Phaser from 'phaser';
import { getMapDefinition, MapDefinition } from '../../config/MapDefinitions';

export interface MiniMapConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  mapWidth: number;
  mapHeight: number;
}

export class MiniMap {
  private scene: Phaser.Scene;
  private config: MiniMapConfig;
  private container: Phaser.GameObjects.Container;
  private background: Phaser.GameObjects.Rectangle;
  private mapGraphics: Phaser.GameObjects.Graphics;
  private playerDot: Phaser.GameObjects.Rectangle;
  private border: Phaser.GameObjects.Rectangle;
  private currentMapId: number = 1;

  constructor(scene: Phaser.Scene, config: MiniMapConfig) {
    this.scene = scene;
    this.config = config;

    this.container = scene.add.container(config.x, config.y);

    // Fondo del minimapa - estilo pergamino/mapa antiguo
    this.background = scene.add.rectangle(
      config.width / 2,
      config.height / 2,
      config.width,
      config.height,
      0x2a3a2a
    );
    this.container.add(this.background);

    // Gráficos del mapa (terreno simplificado)
    this.mapGraphics = scene.add.graphics();
    this.container.add(this.mapGraphics);
    this.drawTerrain();

    // Punto del jugador (más visible)
    this.playerDot = scene.add.rectangle(
      config.width / 2,
      config.height / 2,
      5,
      5,
      0xffd700
    );
    this.playerDot.setStrokeStyle(1, 0xaa8800);
    this.container.add(this.playerDot);

    // Borde exterior medieval
    this.border = scene.add.rectangle(
      config.width / 2,
      config.height / 2,
      config.width,
      config.height
    );
    this.border.setStrokeStyle(3, 0x5a4a38);
    this.border.setFillStyle(0x000000, 0);
    this.container.add(this.border);

    // Borde interior
    const innerBorder = scene.add.rectangle(
      config.width / 2,
      config.height / 2,
      config.width - 4,
      config.height - 4
    );
    innerBorder.setStrokeStyle(1, 0x3a2a18);
    innerBorder.setFillStyle(0x000000, 0);
    this.container.add(innerBorder);

    // Esquinas decorativas del minimapa
    const cornerSize = 8;
    const corners = [
      { x: 2, y: 2 },
      { x: config.width - 2, y: 2 },
      { x: 2, y: config.height - 2 },
      { x: config.width - 2, y: config.height - 2 }
    ];
    corners.forEach(corner => {
      const dec = scene.add.rectangle(corner.x, corner.y, cornerSize, cornerSize, 0x8a6a3a);
      dec.setStrokeStyle(1, 0x5a4a2a);
      this.container.add(dec);
    });

    // Rosa de los vientos (Compass Rose)
    this.createCompassRose(config.width - 15, 15);
  }

  private createCompassRose(x: number, y: number): void {
    // Fondo circular de la rosa
    const compassBg = this.scene.add.circle(x, y, 12, 0x1a1510, 0.9);
    compassBg.setStrokeStyle(1, 0x8a6a3a);
    this.container.add(compassBg);

    // Indicador Norte - más prominente
    const north = this.scene.add.text(x, y - 7, 'N', {
      fontFamily: 'Georgia, serif',
      fontSize: '8px',
      color: '#ffd700',
      fontStyle: 'bold'
    });
    north.setOrigin(0.5);
    this.container.add(north);

    // Indicadores secundarios
    const south = this.scene.add.text(x, y + 6, 'S', {
      fontFamily: 'Georgia, serif',
      fontSize: '6px',
      color: '#aa8866'
    });
    south.setOrigin(0.5);
    this.container.add(south);

    const east = this.scene.add.text(x + 7, y, 'E', {
      fontFamily: 'Georgia, serif',
      fontSize: '6px',
      color: '#aa8866'
    });
    east.setOrigin(0.5);
    this.container.add(east);

    const west = this.scene.add.text(x - 7, y, 'O', {
      fontFamily: 'Georgia, serif',
      fontSize: '6px',
      color: '#aa8866'
    });
    west.setOrigin(0.5);
    this.container.add(west);

    // Cruz central decorativa
    const graphics = this.scene.add.graphics();
    graphics.lineStyle(1, 0x8a6a3a);
    graphics.lineBetween(x, y - 4, x, y + 4);
    graphics.lineBetween(x - 4, y, x + 4, y);
    this.container.add(graphics);
  }

  private drawTerrain(): void {
    const mapDef = getMapDefinition(this.currentMapId);
    this.mapGraphics.clear();

    const scaleX = this.config.width / (this.config.mapWidth * 32);
    const scaleY = this.config.height / (this.config.mapHeight * 32);

    // Agua en los bordes
    const borderWidth = mapDef ? mapDef.waterBorderWidth : 2;
    const borderPixels = borderWidth * 32 * Math.min(scaleX, scaleY);
    this.mapGraphics.fillStyle(0x1a4a8a, 0.8);
    this.mapGraphics.fillRect(0, 0, this.config.width, borderPixels);
    this.mapGraphics.fillRect(0, this.config.height - borderPixels, this.config.width, borderPixels);
    this.mapGraphics.fillRect(0, 0, borderPixels, this.config.height);
    this.mapGraphics.fillRect(this.config.width - borderPixels, 0, borderPixels, this.config.height);

    if (mapDef) {
      // Dibujar caminos
      this.mapGraphics.fillStyle(0x5a5a3a, 0.6);
      for (const path of mapDef.paths) {
        if (path.orientation === 'horizontal') {
          const y = path.fixed * 32 * scaleY;
          const x = path.start * 32 * scaleX;
          const width = (path.end - path.start) * 32 * scaleX;
          const height = path.width * 32 * scaleY;
          this.mapGraphics.fillRect(x, y, width, height);
        } else {
          const x = path.fixed * 32 * scaleX;
          const y = path.start * 32 * scaleY;
          const width = path.width * 32 * scaleX;
          const height = (path.end - path.start) * 32 * scaleY;
          this.mapGraphics.fillRect(x, y, width, height);
        }
      }

      // Dibujar edificios como puntos de interés
      this.mapGraphics.fillStyle(0x8b4513, 1);
      for (const dec of mapDef.decorations) {
        if (dec.type === 'building') {
          const x = dec.x * 32 * scaleX - 6;
          const y = dec.y * 32 * scaleY - 4;
          this.mapGraphics.fillRect(x, y, 12, 8);
        }
      }

      // Dibujar indicadores de salida (flechas o líneas brillantes)
      this.mapGraphics.fillStyle(0x00ff00, 0.8);
      for (const exit of mapDef.exits) {
        const destMap = getMapDefinition(exit.destinationMapId);
        if (!destMap) continue; // No mostrar salidas a mapas no implementados

        const rangeStart = exit.tileRange.start * 32;
        const rangeEnd = exit.tileRange.end * 32;
        const rangeSize = (rangeEnd - rangeStart) * Math.min(scaleX, scaleY);

        switch (exit.direction) {
          case 'north':
            this.mapGraphics.fillRect(
              rangeStart * scaleX,
              0,
              rangeSize,
              3
            );
            break;
          case 'south':
            this.mapGraphics.fillRect(
              rangeStart * scaleX,
              this.config.height - 3,
              rangeSize,
              3
            );
            break;
          case 'east':
            this.mapGraphics.fillRect(
              this.config.width - 3,
              rangeStart * scaleY,
              3,
              rangeSize
            );
            break;
          case 'west':
            this.mapGraphics.fillRect(
              0,
              rangeStart * scaleY,
              3,
              rangeSize
            );
            break;
        }
      }
    } else {
      // Fallback para cuando no hay definición de mapa
      this.mapGraphics.fillStyle(0x5a5a3a, 0.6);
      this.mapGraphics.fillRect(40, 10, 4, this.config.height - 20);
      this.mapGraphics.fillRect(10, 40, this.config.width - 20, 4);
    }
  }

  updateMap(mapId: number): void {
    this.currentMapId = mapId;
    const mapDef = getMapDefinition(mapId);
    if (mapDef) {
      // Actualizar configuración del mapa
      this.config.mapWidth = mapDef.width;
      this.config.mapHeight = mapDef.height;
    }
    this.drawTerrain();
  }

  updatePlayerPosition(worldX: number, worldY: number): void {
    // Convertir posición del mundo a posición del minimapa
    const scaleX = this.config.width / (this.config.mapWidth * 32);
    const scaleY = this.config.height / (this.config.mapHeight * 32);

    const miniX = worldX * scaleX;
    const miniY = worldY * scaleY;

    // Limitar a los bordes del minimapa
    this.playerDot.setPosition(
      Phaser.Math.Clamp(miniX, 2, this.config.width - 2),
      Phaser.Math.Clamp(miniY, 2, this.config.height - 2)
    );
  }

  setDepth(depth: number): void {
    this.container.setDepth(depth);
  }

  destroy(): void {
    this.container.destroy();
  }
}
