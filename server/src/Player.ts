import { Direction, PlayerData } from './types.js';

export class Player {
  readonly id: string;
  readonly name: string;
  x: number;
  y: number;
  direction: Direction;
  mapId: number;
  readonly joinedAt: number;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    // Posición inicial en el mapa 1 (Ciudad de Ullathorpe)
    this.x = 400 + Math.floor(Math.random() * 100) - 50;
    this.y = 300 + Math.floor(Math.random() * 100) - 50;
    this.direction = 'south';
    this.mapId = 1;
    this.joinedAt = Date.now();
  }

  updatePosition(x: number, y: number, direction: Direction, mapId?: number): void {
    this.x = x;
    this.y = y;
    this.direction = direction;
    if (mapId !== undefined) {
      this.mapId = mapId;
    }
  }

  toData(): PlayerData {
    return {
      id: this.id,
      name: this.name,
      x: this.x,
      y: this.y,
      direction: this.direction,
      mapId: this.mapId
    };
  }
}
