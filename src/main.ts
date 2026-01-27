import Phaser from 'phaser';
import { inject } from '@vercel/analytics';
import { BootScene } from './scenes/BootScene';
import { AuthScene } from './scenes/AuthScene';
import { CharacterSelectScene } from './scenes/CharacterSelectScene';
import { LoginScene } from './scenes/LoginScene';
import { GameScene } from './scenes/GameScene';
import { UIScene } from './scenes/UIScene';
import { GAME_CONFIG } from './config/GameConfig';
import { socketManager } from './network/SocketManager';

// Initialize Vercel Analytics
inject();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.CANVAS,
  width: GAME_CONFIG.WIDTH,
  height: GAME_CONFIG.HEIGHT,
  parent: 'game-container',
  backgroundColor: '#000000',
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: [BootScene, AuthScene, CharacterSelectScene, LoginScene, GameScene, UIScene]
};

// Exponer test seam para testing
declare global {
  interface Window {
    __TEST__?: {
      ready: boolean;
      seed: number | null;
      state: () => object;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      commands: Record<string, (...args: any[]) => void>;
    };
    socketManager?: typeof socketManager;
  }
}

// Exponer socketManager SOLO en desarrollo (no en producción por seguridad)
if (import.meta.env.DEV) {
  window.socketManager = socketManager;
}

new Phaser.Game(config);
