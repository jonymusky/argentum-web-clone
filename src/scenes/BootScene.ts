import Phaser from 'phaser';
import { getAllItemIconTypes, getItemIconDataUrl, ItemIconType } from '../config/ItemIcons';
import { getAllSpellIconTypes, getSpellIconDataUrl, SpellIconType } from '../config/SpellIcons';
import { CREATURE_SPRITES, getUniqueSpriteFiles } from '../config/CreatureSprites';
import { gameLogger } from '../utils/Logger';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const centerX = this.cameras.main.centerX;
    const centerY = this.cameras.main.centerY;

    // Fondo oscuro medieval
    this.cameras.main.setBackgroundColor(0x0a0805);

    // Marco decorativo
    const frame = this.add.graphics();
    frame.lineStyle(3, 0x8a6a3a);
    frame.strokeRect(centerX - 200, centerY - 120, 400, 280);
    frame.lineStyle(1, 0x5a4a38);
    frame.strokeRect(centerX - 195, centerY - 115, 390, 270);

    // Esquinas decorativas
    const cornerSize = 16;
    const corners = [
      { x: centerX - 195, y: centerY - 115 },
      { x: centerX + 195, y: centerY - 115 },
      { x: centerX - 195, y: centerY + 155 },
      { x: centerX + 195, y: centerY + 155 }
    ];
    corners.forEach(corner => {
      frame.fillStyle(0x8a6a3a);
      frame.fillRect(corner.x - cornerSize / 2, corner.y - cornerSize / 2, cornerSize, cornerSize);
      frame.lineStyle(1, 0x5a4a2a);
      frame.strokeRect(corner.x - cornerSize / 2, corner.y - cornerSize / 2, cornerSize, cornerSize);
    });

    // Logo/título - estilo medieval
    const titleText = this.add.text(centerX, centerY - 80, '⚜ ARGENTUM ONLINE ⚜', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: '32px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 4,
      fontStyle: 'bold'
    });
    titleText.setOrigin(0.5);

    const subtitleText = this.add.text(centerX, centerY - 40, '— Web Clone —', {
      fontFamily: 'Georgia, serif',
      fontSize: '16px',
      color: '#c0a080'
    });
    subtitleText.setOrigin(0.5);

    const loadingText = this.add.text(centerX, centerY + 20, 'Cargando recursos...', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#8a7a5a'
    });
    loadingText.setOrigin(0.5);

    // Barra de progreso medieval
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x1a1510, 0.9);
    progressBox.fillRect(centerX - 160, centerY + 50, 320, 30);
    progressBox.lineStyle(3, 0x8a6a3a);
    progressBox.strokeRect(centerX - 160, centerY + 50, 320, 30);
    progressBox.lineStyle(1, 0x5a4a38);
    progressBox.strokeRect(centerX - 157, centerY + 53, 314, 24);

    const progressBar = this.add.graphics();

    // Texto de porcentaje
    const percentText = this.add.text(centerX, centerY + 65, '0%', {
      fontFamily: 'Georgia, serif',
      fontSize: '12px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 2
    });
    percentText.setOrigin(0.5);

    // Partículas decorativas flotantes
    const particles: Phaser.GameObjects.Text[] = [];
    const particleChars = ['✦', '✧', '⚜', '•'];
    for (let i = 0; i < 8; i++) {
      const x = centerX - 180 + Math.random() * 360;
      const y = centerY + 100 + Math.random() * 40;
      const char = particleChars[i % particleChars.length];
      const particle = this.add.text(x, y, char, {
        fontFamily: 'Georgia, serif',
        fontSize: '12px',
        color: '#8a6a3a'
      });
      particle.setAlpha(0.3 + Math.random() * 0.4);
      particles.push(particle);

      // Animación de flotación suave
      this.tweens.add({
        targets: particle,
        y: y - 10 - Math.random() * 10,
        alpha: 0.2,
        duration: 1500 + Math.random() * 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      // Gradiente simulado para la barra
      progressBar.fillStyle(0xaa8800, 1);
      progressBar.fillRect(centerX - 155, centerY + 55, 310 * value, 20);
      progressBar.fillStyle(0xffd700, 1);
      progressBar.fillRect(centerX - 155, centerY + 55, 310 * value, 10);
      // Actualizar porcentaje
      percentText.setText(`${Math.round(value * 100)}%`);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
      particles.forEach(p => p.destroy());
    });

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      gameLogger.warn(`Error cargando: ${file.key}`, file.url);
    });

    // Cargar imágenes del Argentum
    this.load.image('grass-texture', 'assets/graficos/6000.png');

    // Cargar edificios del Argentum
    this.load.image('building-5000', 'assets/graficos/5000.png');
    this.load.image('building-5001', 'assets/graficos/5001.png');

    // TODO: Cargar fuentes animadas del Argentum when frame dimensions are properly analyzed
    // 198.png and 200.png are 1024x1024 but need proper frame size calculation

    // Cargar música del Argentum (si existe)
    // Los tracks que se usan en el juego
    const musicTracks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
    musicTracks.forEach(trackId => {
      const key = `music_${trackId}`;
      // Cargar solo MP3 para evitar problemas de fallback
      this.load.audio(key, `assets/music/${trackId}.mp3`);
    });

    // Cargar efectos de sonido comunes
    const commonSfx = [
      // Combate
      2,    // Golpe con arma
      10,   // Golpe recibido
      11,   // Muerte hombre
      12,   // Golpe con arma 2
      37,   // Bloqueo con escudo
      // Criaturas comunes
      9,    // Aullido lobo
      35,   // Lobo atacando
      78,   // Oso
      33,   // Zombie
      // Hechizos
      16,   // Rayo/Inmovilizar
      17,   // Curar
      19,   // Flecha mágica
      27,   // Tormenta de fuego
      // Acciones
      7,    // Comer
      46,   // Tomar poción
      453,  // Monedas
      554,  // Level up
      // UI
      10,   // Error (golpe recibido)
      106,  // Campanitas (resultado dados)
      210,  // Click
    ];
    commonSfx.forEach(sfxId => {
      const key = `sfx_${sfxId}`;
      this.load.audio(key, `assets/sfx/${sfxId}.mp3`);
    });

    // Sonido de dados (nombre especial)
    this.load.audio('sfx_cupdice', 'assets/sfx/cupdice.mp3');

    // Cargar assets de interface (estilo Argentum original)
    this.loadInterfaceAssets();

    // Cargar spritesheets de criaturas
    this.loadCreatureSpritesheets();
  }

  private loadInterfaceAssets(): void {
    // Ventana principal y variantes
    this.load.image('ui-main-window', 'assets/interface/es_ventanaprincipal.png');
    this.load.image('ui-main-window-hechizos', 'assets/interface/es_ventanaprincipal-hechizos.png');
    this.load.image('ui-main-window-stats', 'assets/interface/es_ventanaprincipal_stats.png');

    // Barras de estado
    this.load.image('ui-barra-vida', 'assets/interface/es_barradevida.png');
    this.load.image('ui-barra-mana', 'assets/interface/es_barrademana.png');
    this.load.image('ui-barra-energia', 'assets/interface/es_barradeenergia.png');
    this.load.image('ui-barra-hambre', 'assets/interface/es_barradehambre.png');
    this.load.image('ui-barra-sed', 'assets/interface/es_barradesed.png');
    this.load.image('ui-barra-exp', 'assets/interface/es_barraexperiencia.png');

    // Botones
    this.load.image('ui-boton-stats', 'assets/interface/boton-stats-default.png');
    this.load.image('ui-boton-stats-over', 'assets/interface/boton-stats-over.png');
    this.load.image('ui-boton-menu', 'assets/interface/boton-menu-default.png');
    this.load.image('ui-boton-menu-over', 'assets/interface/boton-menu-over.png');
    this.load.image('ui-boton-hechizos', 'assets/interface/boton-hechizos-default.png');
    this.load.image('ui-boton-hechizos-over', 'assets/interface/boton-hechizos-over.png');
  }

  private loadCreatureSpritesheets(): void {
    // Cargar cada configuración de criatura única
    const loadedFiles = new Set<string>();

    Object.entries(CREATURE_SPRITES).forEach(([creatureName, config]) => {
      // Solo cargar cada archivo una vez
      if (loadedFiles.has(config.file)) return;
      loadedFiles.add(config.file);

      const key = `creature-${config.file.replace('.png', '')}`;

      if (config.atlasJson) {
        // Cargar como texture atlas (permite coordenadas exactas por frame)
        this.load.atlas(
          key,
          `assets/creatures/${config.file}`,
          `assets/creatures/${config.atlasJson}`
        );
      } else if (config.frameWidth && config.frameHeight) {
        // Cargar como spritesheet tradicional
        this.load.spritesheet(key, `assets/creatures/${config.file}`, {
          frameWidth: config.frameWidth,
          frameHeight: config.frameHeight,
          margin: config.margin ?? 0,
          spacing: config.spacing ?? 0
        });
      }
    });
  }

  create(): void {
    // Crear todos los assets del juego
    this.createTileTextures();
    this.createCharacterSprites();
    this.createEnemySprites();
    this.createCreatureAnimations();
    this.createItemAndSpellIcons();

    // Transicionar a AuthScene (login/registro con persistencia)
    this.scene.start('AuthScene');
  }

  private createCreatureAnimations(): void {
    // Crear animaciones para cada tipo de criatura
    Object.entries(CREATURE_SPRITES).forEach(([creatureName, config]) => {
      const textureKey = `creature-${config.file.replace('.png', '')}`;

      // Verificar que la textura existe
      if (!this.textures.exists(textureKey)) {
        gameLogger.warn(`Textura de criatura no encontrada: ${textureKey}`);
        return;
      }

      // Crear animaciones para cada dirección
      const directions = ['south', 'east', 'north', 'west'] as const;
      const animConfigs = {
        south: config.animations.walkSouth,
        east: config.animations.walkEast,
        north: config.animations.walkNorth,
        west: config.animations.walkWest
      };

      directions.forEach(dir => {
        const animKey = `${creatureName}-walk-${dir}`;

        // Evitar crear animaciones duplicadas
        if (this.anims.exists(animKey)) return;

        const frames = animConfigs[dir];
        if (frames && frames.length > 0) {
          this.anims.create({
            key: animKey,
            frames: frames.map(frameIndex => ({
              key: textureKey,
              frame: frameIndex
            })),
            frameRate: 8,
            repeat: -1
          });
        }
      });

      // Crear animación idle
      const idleKey = `${creatureName}-idle`;
      if (!this.anims.exists(idleKey)) {
        this.anims.create({
          key: idleKey,
          frames: [{ key: textureKey, frame: config.animations.idle }],
          frameRate: 1,
          repeat: 0
        });
      }
    });

    gameLogger.info('Animaciones de criaturas creadas');
  }

  private createTileTextures(): void {
    const tileSize = 32;

    // Intentar usar la textura de pasto real
    const grassTexture = this.textures.get('grass-texture');
    let useRealGrass = grassTexture && grassTexture.key !== '__MISSING';

    // Crear tiles de pasto
    for (let i = 0; i < 4; i++) {
      const canvas = document.createElement('canvas');
      canvas.width = tileSize;
      canvas.height = tileSize;
      const ctx = canvas.getContext('2d')!;

      if (useRealGrass) {
        const source = grassTexture.getSourceImage() as HTMLImageElement;
        // Extraer diferentes partes de la textura de pasto
        const srcX = (i % 2) * 64;
        const srcY = Math.floor(i / 2) * 32;
        ctx.drawImage(source, srcX, srcY, 64, 32, 0, 0, tileSize, tileSize);
      } else {
        // Placeholder de pasto con variación
        const greenBase = [0x3d6a3d, 0x4d7a4d, 0x3d5a3d, 0x4d6a4d][i];
        ctx.fillStyle = '#' + greenBase.toString(16).padStart(6, '0');
        ctx.fillRect(0, 0, tileSize, tileSize);

        // Detalles de hierba
        ctx.fillStyle = 'rgba(30, 70, 30, 0.4)';
        for (let j = 0; j < 8; j++) {
          const x = Math.random() * tileSize;
          const y = Math.random() * tileSize;
          ctx.fillRect(x, y, 2, 4);
        }
      }

      const key = `tile-grass-${i}`;
      if (this.textures.exists(key)) this.textures.remove(key);
      this.textures.addCanvas(key, canvas);
    }

    // Tile de agua
    const waterCanvas = document.createElement('canvas');
    waterCanvas.width = tileSize;
    waterCanvas.height = tileSize;
    const waterCtx = waterCanvas.getContext('2d')!;

    // Gradiente de agua
    const gradient = waterCtx.createLinearGradient(0, 0, tileSize, tileSize);
    gradient.addColorStop(0, '#1a4a8a');
    gradient.addColorStop(0.5, '#2a5a9a');
    gradient.addColorStop(1, '#1a4a8a');
    waterCtx.fillStyle = gradient;
    waterCtx.fillRect(0, 0, tileSize, tileSize);

    // Brillos
    waterCtx.fillStyle = 'rgba(100, 150, 200, 0.3)';
    waterCtx.fillRect(5, 5, 8, 3);
    waterCtx.fillRect(20, 15, 6, 2);

    if (this.textures.exists('tile-water')) this.textures.remove('tile-water');
    this.textures.addCanvas('tile-water', waterCanvas);

    // Tile de camino
    const pathCanvas = document.createElement('canvas');
    pathCanvas.width = tileSize;
    pathCanvas.height = tileSize;
    const pathCtx = pathCanvas.getContext('2d')!;

    pathCtx.fillStyle = '#8b7355';
    pathCtx.fillRect(0, 0, tileSize, tileSize);

    // Piedras y textura
    pathCtx.fillStyle = '#7a6245';
    for (let j = 0; j < 15; j++) {
      pathCtx.fillRect(
        Math.random() * tileSize,
        Math.random() * tileSize,
        2 + Math.random() * 3,
        1 + Math.random() * 2
      );
    }

    if (this.textures.exists('tile-path')) this.textures.remove('tile-path');
    this.textures.addCanvas('tile-path', pathCanvas);

    // ============ TILES DE MAZMORRA ============
    // Piso de piedra/adoquín oscuro para mazmorras
    for (let i = 0; i < 4; i++) {
      const dungeonCanvas = document.createElement('canvas');
      dungeonCanvas.width = tileSize;
      dungeonCanvas.height = tileSize;
      const dungeonCtx = dungeonCanvas.getContext('2d')!;

      // Base de piedra oscura con variaciones
      const baseColors = [0x2a2a32, 0x252530, 0x2f2f38, 0x28282e][i];
      dungeonCtx.fillStyle = '#' + baseColors.toString(16).padStart(6, '0');
      dungeonCtx.fillRect(0, 0, tileSize, tileSize);

      // Patrón de adoquines
      dungeonCtx.strokeStyle = '#1a1a22';
      dungeonCtx.lineWidth = 1;

      // Líneas horizontales de piedras
      const stoneHeight = 8;
      for (let row = 0; row < 4; row++) {
        const y = row * stoneHeight;
        dungeonCtx.beginPath();
        dungeonCtx.moveTo(0, y);
        dungeonCtx.lineTo(tileSize, y);
        dungeonCtx.stroke();

        // Líneas verticales alternadas
        const offset = (row % 2) * 8;
        for (let col = 0; col < 5; col++) {
          const x = offset + col * 16;
          if (x < tileSize) {
            dungeonCtx.beginPath();
            dungeonCtx.moveTo(x, y);
            dungeonCtx.lineTo(x, y + stoneHeight);
            dungeonCtx.stroke();
          }
        }
      }

      // Detalles de suciedad y grietas
      dungeonCtx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      for (let j = 0; j < 5; j++) {
        const dx = Math.random() * tileSize;
        const dy = Math.random() * tileSize;
        dungeonCtx.fillRect(dx, dy, 1 + Math.random() * 2, 1 + Math.random() * 2);
      }

      // Manchas de humedad/musgo
      dungeonCtx.fillStyle = 'rgba(30, 50, 30, 0.15)';
      for (let j = 0; j < 2; j++) {
        const mx = Math.random() * tileSize;
        const my = Math.random() * tileSize;
        dungeonCtx.beginPath();
        dungeonCtx.arc(mx, my, 2 + Math.random() * 3, 0, Math.PI * 2);
        dungeonCtx.fill();
      }

      const dungeonKey = `tile-dungeon-${i}`;
      if (this.textures.exists(dungeonKey)) this.textures.remove(dungeonKey);
      this.textures.addCanvas(dungeonKey, dungeonCanvas);
    }

    // ============ TILES DE NIEVE ============
    // Piso nevado para el pico nevado
    for (let i = 0; i < 4; i++) {
      const snowCanvas = document.createElement('canvas');
      snowCanvas.width = tileSize;
      snowCanvas.height = tileSize;
      const snowCtx = snowCanvas.getContext('2d')!;

      // Base de nieve con variaciones
      const snowColors = [0xe8e8f0, 0xf0f0f8, 0xe0e0ea, 0xeaeaf2][i];
      snowCtx.fillStyle = '#' + snowColors.toString(16).padStart(6, '0');
      snowCtx.fillRect(0, 0, tileSize, tileSize);

      // Sombras sutiles de la nieve
      snowCtx.fillStyle = 'rgba(180, 190, 210, 0.3)';
      for (let j = 0; j < 6; j++) {
        const sx = Math.random() * tileSize;
        const sy = Math.random() * tileSize;
        snowCtx.beginPath();
        snowCtx.ellipse(sx, sy, 3 + Math.random() * 4, 2 + Math.random() * 2, 0, 0, Math.PI * 2);
        snowCtx.fill();
      }

      // Brillos de nieve
      snowCtx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      for (let j = 0; j < 8; j++) {
        const bx = Math.random() * tileSize;
        const by = Math.random() * tileSize;
        snowCtx.fillRect(bx, by, 1, 1);
      }

      // Pequeñas rocas asomando
      if (Math.random() > 0.6) {
        snowCtx.fillStyle = '#8a8a9a';
        const rx = 8 + Math.random() * 16;
        const ry = 8 + Math.random() * 16;
        snowCtx.beginPath();
        snowCtx.ellipse(rx, ry, 2 + Math.random() * 2, 1 + Math.random() * 1.5, 0, 0, Math.PI * 2);
        snowCtx.fill();
      }

      const snowKey = `tile-snow-${i}`;
      if (this.textures.exists(snowKey)) this.textures.remove(snowKey);
      this.textures.addCanvas(snowKey, snowCanvas);
    }

    // Camino de piedra para mazmorra
    const dungeonPathCanvas = document.createElement('canvas');
    dungeonPathCanvas.width = tileSize;
    dungeonPathCanvas.height = tileSize;
    const dungeonPathCtx = dungeonPathCanvas.getContext('2d')!;

    // Piedra más clara para el camino
    dungeonPathCtx.fillStyle = '#3a3a45';
    dungeonPathCtx.fillRect(0, 0, tileSize, tileSize);

    // Borde sutil
    dungeonPathCtx.strokeStyle = '#2a2a35';
    dungeonPathCtx.lineWidth = 1;
    dungeonPathCtx.strokeRect(0.5, 0.5, tileSize - 1, tileSize - 1);

    // Textura de piedra
    dungeonPathCtx.fillStyle = 'rgba(50, 50, 60, 0.3)';
    for (let j = 0; j < 10; j++) {
      dungeonPathCtx.fillRect(
        Math.random() * tileSize,
        Math.random() * tileSize,
        2 + Math.random() * 3,
        1 + Math.random() * 2
      );
    }

    if (this.textures.exists('tile-dungeon-path')) this.textures.remove('tile-dungeon-path');
    this.textures.addCanvas('tile-dungeon-path', dungeonPathCanvas);

    // Camino de nieve pisada
    const snowPathCanvas = document.createElement('canvas');
    snowPathCanvas.width = tileSize;
    snowPathCanvas.height = tileSize;
    const snowPathCtx = snowPathCanvas.getContext('2d')!;

    // Nieve compactada/pisada
    snowPathCtx.fillStyle = '#c8c8d8';
    snowPathCtx.fillRect(0, 0, tileSize, tileSize);

    // Huellas sutiles
    snowPathCtx.fillStyle = 'rgba(160, 170, 190, 0.4)';
    for (let j = 0; j < 4; j++) {
      const hx = 4 + Math.random() * 24;
      const hy = 4 + Math.random() * 24;
      snowPathCtx.beginPath();
      snowPathCtx.ellipse(hx, hy, 3, 5, Math.random() * Math.PI, 0, Math.PI * 2);
      snowPathCtx.fill();
    }

    if (this.textures.exists('tile-snow-path')) this.textures.remove('tile-snow-path');
    this.textures.addCanvas('tile-snow-path', snowPathCanvas);
  }

  private createCharacterSprites(): void {
    const frameW = 24;
    const frameH = 32;

    // Colores del jugador
    const bodyColor = '#4a7fff';
    const skinColor = '#ffcc99';
    const hairColor = '#5a3a1a';

    // Crear sprites para cada dirección
    const directions: Array<{ name: string; bodyOffsetX: number; faceDir: number }> = [
      { name: 'south', bodyOffsetX: 0, faceDir: 1 },   // Mirando abajo
      { name: 'north', bodyOffsetX: 0, faceDir: -1 },  // Mirando arriba
      { name: 'east', bodyOffsetX: 2, faceDir: 1 },    // Mirando derecha
      { name: 'west', bodyOffsetX: -2, faceDir: -1 }   // Mirando izquierda
    ];

    directions.forEach(dir => {
      // Crear 6 frames de animación por dirección
      for (let frame = 0; frame < 6; frame++) {
        const canvas = document.createElement('canvas');
        canvas.width = frameW;
        canvas.height = frameH;
        const ctx = canvas.getContext('2d')!;

        // Animación de caminar (offset de piernas)
        const walkOffset = Math.sin(frame * Math.PI / 3) * 2;
        const legOffset = frame % 2 === 0 ? 1 : -1;

        // Dibujar personaje
        this.drawCharacter(ctx, frameW, frameH, {
          bodyColor,
          skinColor,
          hairColor,
          direction: dir.name,
          walkOffset,
          legOffset,
          bodyOffsetX: dir.bodyOffsetX
        });

        const key = `player-${dir.name}-${frame}`;
        if (this.textures.exists(key)) this.textures.remove(key);
        this.textures.addCanvas(key, canvas);
      }
    });

    // Sprite estático del jugador (sur, frame 0)
    const staticCanvas = document.createElement('canvas');
    staticCanvas.width = frameW;
    staticCanvas.height = frameH;
    const staticCtx = staticCanvas.getContext('2d')!;
    this.drawCharacter(staticCtx, frameW, frameH, {
      bodyColor,
      skinColor,
      hairColor,
      direction: 'south',
      walkOffset: 0,
      legOffset: 0,
      bodyOffsetX: 0
    });

    if (this.textures.exists('player')) this.textures.remove('player');
    this.textures.addCanvas('player', staticCanvas);
  }

  private drawCharacter(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    opts: {
      bodyColor: string;
      skinColor: string;
      hairColor: string;
      direction: string;
      walkOffset: number;
      legOffset: number;
      bodyOffsetX: number;
    }
  ): void {
    const { bodyColor, skinColor, hairColor, direction, walkOffset, legOffset, bodyOffsetX } = opts;
    const centerX = w / 2 + bodyOffsetX;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(w / 2, h - 2, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Piernas
    ctx.fillStyle = '#3a3a5a';
    if (direction === 'east' || direction === 'west') {
      // Vista lateral - una pierna visible
      ctx.fillRect(centerX - 3, h - 12 + walkOffset, 6, 10);
    } else {
      // Vista frontal/trasera - dos piernas
      ctx.fillRect(centerX - 5, h - 12 + legOffset, 4, 10);
      ctx.fillRect(centerX + 1, h - 12 - legOffset, 4, 10);
    }

    // Cuerpo
    ctx.fillStyle = bodyColor;
    ctx.fillRect(centerX - 6, h - 22, 12, 12);

    // Brazos
    if (direction === 'east') {
      ctx.fillRect(centerX + 5, h - 20, 4, 8);
    } else if (direction === 'west') {
      ctx.fillRect(centerX - 9, h - 20, 4, 8);
    } else {
      ctx.fillRect(centerX - 9, h - 20 + Math.abs(walkOffset), 4, 8);
      ctx.fillRect(centerX + 5, h - 20 - Math.abs(walkOffset), 4, 8);
    }

    // Cabeza
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(centerX, h - 26, 6, 0, Math.PI * 2);
    ctx.fill();

    // Pelo
    ctx.fillStyle = hairColor;
    if (direction === 'north') {
      // Pelo visto desde atrás
      ctx.beginPath();
      ctx.arc(centerX, h - 27, 6, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(centerX - 6, h - 27, 12, 4);
    } else {
      // Pelo visto de frente o lado
      ctx.beginPath();
      ctx.arc(centerX, h - 28, 5, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // Ojos (solo si no mira hacia arriba)
    if (direction !== 'north') {
      ctx.fillStyle = '#000000';
      if (direction === 'east') {
        ctx.fillRect(centerX + 2, h - 27, 2, 2);
      } else if (direction === 'west') {
        ctx.fillRect(centerX - 4, h - 27, 2, 2);
      } else {
        ctx.fillRect(centerX - 3, h - 27, 2, 2);
        ctx.fillRect(centerX + 1, h - 27, 2, 2);
      }
    }
  }

  private createEnemySprites(): void {
    const frameW = 24;
    const frameH = 32;

    // ============ ENEMIGOS ============

    // Lobo - cuadrúpedo gris
    this.createEnemyCanvas('enemy-wolf', frameW, frameH, (ctx) => {
      // Cuerpo horizontal
      ctx.fillStyle = '#666666';
      ctx.fillRect(4, frameH - 14, 16, 8);
      // Cabeza
      ctx.fillRect(16, frameH - 18, 6, 8);
      // Orejas
      ctx.fillRect(17, frameH - 21, 2, 3);
      ctx.fillRect(20, frameH - 21, 2, 3);
      // Patas
      ctx.fillStyle = '#444444';
      ctx.fillRect(6, frameH - 8, 3, 6);
      ctx.fillRect(14, frameH - 8, 3, 6);
      // Cola
      ctx.fillStyle = '#555555';
      ctx.fillRect(2, frameH - 12, 4, 3);
      // Ojos
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(19, frameH - 16, 2, 2);
    });

    // Araña - púrpura con patas
    this.createEnemyCanvas('enemy-spider', frameW, frameH, (ctx) => {
      // Cuerpo
      ctx.fillStyle = '#4a2a4a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 10, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Abdomen
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 6, 5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Patas
      ctx.strokeStyle = '#3a1a3a';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(frameW / 2 - 6, frameH - 10);
        ctx.lineTo(frameW / 2 - 12, frameH - 5 + i * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(frameW / 2 + 6, frameH - 10);
        ctx.lineTo(frameW / 2 + 12, frameH - 5 + i * 2);
        ctx.stroke();
      }
      // Ojos (múltiples)
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(frameW / 2 - 4, frameH - 14, 2, 2);
      ctx.fillRect(frameW / 2 - 1, frameH - 14, 2, 2);
      ctx.fillRect(frameW / 2 + 2, frameH - 14, 2, 2);
    });

    // Esqueleto - huesos blancos
    this.createEnemyCanvas('enemy-skeleton', frameW, frameH, (ctx) => {
      // Cabeza (calavera)
      ctx.fillStyle = '#dddddd';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 24, 6, 0, Math.PI * 2);
      ctx.fill();
      // Cuencas de ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 4, frameH - 26, 3, 3);
      ctx.fillRect(frameW / 2 + 1, frameH - 26, 3, 3);
      // Nariz
      ctx.fillRect(frameW / 2 - 1, frameH - 23, 2, 2);
      // Costillas
      ctx.fillStyle = '#cccccc';
      ctx.fillRect(frameW / 2 - 4, frameH - 18, 8, 2);
      ctx.fillRect(frameW / 2 - 3, frameH - 15, 6, 2);
      ctx.fillRect(frameW / 2 - 2, frameH - 12, 4, 2);
      // Brazos (huesos)
      ctx.fillRect(frameW / 2 - 8, frameH - 18, 3, 8);
      ctx.fillRect(frameW / 2 + 5, frameH - 18, 3, 8);
      // Piernas
      ctx.fillRect(frameW / 2 - 4, frameH - 10, 2, 8);
      ctx.fillRect(frameW / 2 + 2, frameH - 10, 2, 8);
    });

    // Bandido - humanoide con capa marrón
    this.createEnemyCanvas('enemy-bandit', frameW, frameH, (ctx) => {
      // Piernas
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo (capa)
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 12, 12);
      // Brazos
      ctx.fillRect(frameW / 2 - 9, frameH - 20, 4, 8);
      ctx.fillRect(frameW / 2 + 5, frameH - 20, 4, 8);
      // Cabeza con capucha
      ctx.fillStyle = '#4a2a1a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 7, 0, Math.PI * 2);
      ctx.fill();
      // Cara
      ctx.fillStyle = '#dda080';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 25, 4, 0, Math.PI * 2);
      ctx.fill();
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 26, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 26, 2, 2);
    });

    // Goblin - pequeño verde con orejas puntiagudas
    this.createEnemyCanvas('enemy-goblin', frameW, frameH, (ctx) => {
      // Piernas
      ctx.fillStyle = '#2a4a2a';
      ctx.fillRect(frameW / 2 - 4, frameH - 10, 3, 8);
      ctx.fillRect(frameW / 2 + 1, frameH - 10, 3, 8);
      // Cuerpo (más pequeño)
      ctx.fillStyle = '#3a5a3a';
      ctx.fillRect(frameW / 2 - 5, frameH - 18, 10, 10);
      // Brazos
      ctx.fillRect(frameW / 2 - 8, frameH - 16, 3, 6);
      ctx.fillRect(frameW / 2 + 5, frameH - 16, 3, 6);
      // Cabeza verde
      ctx.fillStyle = '#4a7a4a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 22, 5, 0, Math.PI * 2);
      ctx.fill();
      // Orejas puntiagudas
      ctx.fillStyle = '#3a6a3a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 6, frameH - 22);
      ctx.lineTo(frameW / 2 - 10, frameH - 28);
      ctx.lineTo(frameW / 2 - 4, frameH - 24);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 6, frameH - 22);
      ctx.lineTo(frameW / 2 + 10, frameH - 28);
      ctx.lineTo(frameW / 2 + 4, frameH - 24);
      ctx.fill();
      // Ojos amarillos
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(frameW / 2 - 3, frameH - 23, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 23, 2, 2);
      // Boca con colmillos
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(frameW / 2 - 2, frameH - 19, 1, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 19, 1, 2);
    });

    // ============ NUEVOS ENEMIGOS ============

    // Rata - pequeña, gris
    this.createEnemyCanvas('enemy-rat', frameW, frameH, (ctx) => {
      // Cuerpo pequeño ovalado
      ctx.fillStyle = '#6a6a6a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 6, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cabeza
      ctx.fillStyle = '#7a7a7a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 + 6, frameH - 7, 4, 3, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Orejas redondas
      ctx.fillStyle = '#8a7a7a';
      ctx.beginPath();
      ctx.arc(frameW / 2 + 6, frameH - 11, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 9, frameH - 10, 2, 0, Math.PI * 2);
      ctx.fill();
      // Cola larga
      ctx.strokeStyle = '#8a7a7a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 6, frameH - 6);
      ctx.quadraticCurveTo(frameW / 2 - 12, frameH - 10, frameW / 2 - 10, frameH - 14);
      ctx.stroke();
      // Patas
      ctx.fillStyle = '#8a7a7a';
      ctx.fillRect(frameW / 2 - 4, frameH - 3, 2, 2);
      ctx.fillRect(frameW / 2 + 2, frameH - 3, 2, 2);
      // Ojos rojos pequeños
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(frameW / 2 + 8, frameH - 8, 2, 2);
      // Bigotes
      ctx.strokeStyle = '#aaaaaa';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 10, frameH - 6);
      ctx.lineTo(frameW / 2 + 14, frameH - 5);
      ctx.moveTo(frameW / 2 + 10, frameH - 7);
      ctx.lineTo(frameW / 2 + 14, frameH - 7);
      ctx.stroke();
    });

    // Oso - grande, marrón
    this.createEnemyCanvas('enemy-bear', frameW, frameH, (ctx) => {
      // Cuerpo grande
      ctx.fillStyle = '#5a3a2a';
      ctx.fillRect(frameW / 2 - 8, frameH - 18, 16, 14);
      // Patas delanteras
      ctx.fillStyle = '#4a2a1a';
      ctx.fillRect(frameW / 2 - 10, frameH - 14, 4, 12);
      ctx.fillRect(frameW / 2 + 6, frameH - 14, 4, 12);
      // Patas traseras
      ctx.fillRect(frameW / 2 - 6, frameH - 6, 4, 4);
      ctx.fillRect(frameW / 2 + 2, frameH - 6, 4, 4);
      // Cabeza
      ctx.fillStyle = '#5a3a2a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 22, 6, 0, Math.PI * 2);
      ctx.fill();
      // Orejas redondas
      ctx.fillStyle = '#4a2a1a';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 5, frameH - 27, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 5, frameH - 27, 2, 0, Math.PI * 2);
      ctx.fill();
      // Hocico
      ctx.fillStyle = '#7a5a4a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 20, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Nariz
      ctx.fillStyle = '#2a1a1a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 20, 1, 0, Math.PI * 2);
      ctx.fill();
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 3, frameH - 24, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 24, 2, 2);
    });

    // Serpiente - verde, alargada
    this.createEnemyCanvas('enemy-snake', frameW, frameH, (ctx) => {
      // Cuerpo serpenteante
      ctx.strokeStyle = '#3a6a3a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 8, frameH - 4);
      ctx.quadraticCurveTo(frameW / 2 - 4, frameH - 10, frameW / 2, frameH - 6);
      ctx.quadraticCurveTo(frameW / 2 + 4, frameH - 2, frameW / 2 + 6, frameH - 8);
      ctx.quadraticCurveTo(frameW / 2 + 8, frameH - 14, frameW / 2 + 4, frameH - 16);
      ctx.stroke();
      // Escamas (patrón)
      ctx.fillStyle = '#4a8a4a';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 4, frameH - 7, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 3, frameH - 5, 2, 0, Math.PI * 2);
      ctx.fill();
      // Cabeza
      ctx.fillStyle = '#3a6a3a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 + 4, frameH - 18, 4, 3, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Ojos amarillos con pupilas verticales
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(frameW / 2 + 2, frameH - 19, 2, 2);
      ctx.fillRect(frameW / 2 + 5, frameH - 19, 2, 2);
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 + 2, frameH - 19, 1, 2);
      ctx.fillRect(frameW / 2 + 6, frameH - 19, 1, 2);
      // Lengua bífida
      ctx.strokeStyle = '#ff4444';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 7, frameH - 18);
      ctx.lineTo(frameW / 2 + 10, frameH - 17);
      ctx.moveTo(frameW / 2 + 7, frameH - 18);
      ctx.lineTo(frameW / 2 + 10, frameH - 19);
      ctx.stroke();
    });

    // Jabalí - marrón con colmillos
    this.createEnemyCanvas('enemy-boar', frameW, frameH, (ctx) => {
      // Cuerpo robusto
      ctx.fillStyle = '#5a4a3a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 10, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Patas cortas
      ctx.fillStyle = '#4a3a2a';
      ctx.fillRect(frameW / 2 - 6, frameH - 6, 3, 4);
      ctx.fillRect(frameW / 2 + 3, frameH - 6, 3, 4);
      // Cabeza
      ctx.fillStyle = '#5a4a3a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 + 8, frameH - 12, 5, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Hocico
      ctx.fillStyle = '#7a5a4a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 + 12, frameH - 11, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Colmillos
      ctx.fillStyle = '#eeeeee';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 10, frameH - 9);
      ctx.lineTo(frameW / 2 + 8, frameH - 14);
      ctx.lineTo(frameW / 2 + 11, frameH - 10);
      ctx.fill();
      // Ojos pequeños
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(frameW / 2 + 7, frameH - 14, 2, 2);
      // Orejas
      ctx.fillStyle = '#4a3a2a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 5, frameH - 14);
      ctx.lineTo(frameW / 2 + 3, frameH - 18);
      ctx.lineTo(frameW / 2 + 6, frameH - 15);
      ctx.fill();
      // Pelo en la espalda
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 14);
      ctx.lineTo(frameW / 2 - 2, frameH - 17);
      ctx.lineTo(frameW / 2 + 2, frameH - 14);
      ctx.lineTo(frameW / 2 + 4, frameH - 17);
      ctx.stroke();
    });

    // Zombie - humanoide verde/gris, descompuesto
    this.createEnemyCanvas('enemy-zombie', frameW, frameH, (ctx) => {
      // Piernas desiguales
      ctx.fillStyle = '#4a5a4a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 10, 4, 8);
      // Cuerpo rasgado
      ctx.fillStyle = '#5a6a5a';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 12, 12);
      // Ropa rasgada
      ctx.fillStyle = '#3a4a3a';
      ctx.fillRect(frameW / 2 - 4, frameH - 20, 3, 8);
      ctx.fillRect(frameW / 2 + 2, frameH - 18, 2, 6);
      // Brazos extendidos
      ctx.fillStyle = '#5a6a5a';
      ctx.fillRect(frameW / 2 - 12, frameH - 20, 6, 4);
      ctx.fillRect(frameW / 2 + 6, frameH - 18, 6, 4);
      // Cabeza
      ctx.fillStyle = '#6a7a6a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 6, 0, Math.PI * 2);
      ctx.fill();
      // Pelo despeinado
      ctx.fillStyle = '#3a4a3a';
      ctx.fillRect(frameW / 2 - 5, frameH - 32, 3, 4);
      ctx.fillRect(frameW / 2 + 2, frameH - 31, 2, 3);
      // Ojos vacíos
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(frameW / 2 - 4, frameH - 28, 3, 3);
      ctx.fillRect(frameW / 2 + 1, frameH - 28, 3, 3);
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 3, frameH - 27, 1, 1);
      ctx.fillRect(frameW / 2 + 2, frameH - 27, 1, 1);
      // Boca abierta
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(frameW / 2 - 3, frameH - 23, 6, 3);
    });

    // Fantasma - espíritu translúcido azul
    this.createEnemyCanvas('enemy-ghost', frameW, frameH, (ctx) => {
      // Cuerpo etéreo
      ctx.fillStyle = 'rgba(100, 150, 200, 0.6)';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 6, frameH - 2);
      ctx.quadraticCurveTo(frameW / 2 - 8, frameH - 15, frameW / 2 - 6, frameH - 24);
      ctx.quadraticCurveTo(frameW / 2, frameH - 30, frameW / 2 + 6, frameH - 24);
      ctx.quadraticCurveTo(frameW / 2 + 8, frameH - 15, frameW / 2 + 6, frameH - 2);
      // Ondas en la parte inferior
      ctx.quadraticCurveTo(frameW / 2 + 4, frameH - 6, frameW / 2 + 2, frameH - 2);
      ctx.quadraticCurveTo(frameW / 2, frameH - 6, frameW / 2 - 2, frameH - 2);
      ctx.quadraticCurveTo(frameW / 2 - 4, frameH - 6, frameW / 2 - 6, frameH - 2);
      ctx.fill();
      // Brillo interior
      ctx.fillStyle = 'rgba(150, 200, 255, 0.4)';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 18, 4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Ojos negros huecos
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 - 3, frameH - 22, 2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(frameW / 2 + 3, frameH - 22, 2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Boca de lamento
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 16, 2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Slime - blob verde gelatinoso
    this.createEnemyCanvas('enemy-slime', frameW, frameH, (ctx) => {
      // Cuerpo gelatinoso
      ctx.fillStyle = '#4a8a4a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 8, frameH - 2);
      ctx.quadraticCurveTo(frameW / 2 - 10, frameH - 8, frameW / 2 - 6, frameH - 14);
      ctx.quadraticCurveTo(frameW / 2, frameH - 18, frameW / 2 + 6, frameH - 14);
      ctx.quadraticCurveTo(frameW / 2 + 10, frameH - 8, frameW / 2 + 8, frameH - 2);
      ctx.lineTo(frameW / 2 - 8, frameH - 2);
      ctx.fill();
      // Brillo
      ctx.fillStyle = 'rgba(150, 255, 150, 0.5)';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 - 2, frameH - 12, 3, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Ojos simples
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 3, frameH - 10, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 3, frameH - 10, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 3, frameH - 10, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 3, frameH - 10, 1, 0, Math.PI * 2);
      ctx.fill();
      // Gotitas
      ctx.fillStyle = '#3a7a3a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 - 10, frameH - 4, 2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Golem - constructo de piedra gris
    this.createEnemyCanvas('enemy-golem', frameW, frameH, (ctx) => {
      // Piernas de piedra
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(frameW / 2 - 6, frameH - 10, 5, 8);
      ctx.fillRect(frameW / 2 + 1, frameH - 10, 5, 8);
      // Cuerpo masivo
      ctx.fillStyle = '#6a6a6a';
      ctx.fillRect(frameW / 2 - 8, frameH - 24, 16, 16);
      // Grietas
      ctx.strokeStyle = '#4a4a4a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 22);
      ctx.lineTo(frameW / 2 - 2, frameH - 16);
      ctx.lineTo(frameW / 2 - 5, frameH - 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 4, frameH - 20);
      ctx.lineTo(frameW / 2 + 2, frameH - 14);
      ctx.stroke();
      // Brazos de piedra
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(frameW / 2 - 12, frameH - 22, 5, 12);
      ctx.fillRect(frameW / 2 + 7, frameH - 22, 5, 12);
      // Cabeza angular
      ctx.fillStyle = '#7a7a7a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 5, frameH - 24);
      ctx.lineTo(frameW / 2, frameH - 32);
      ctx.lineTo(frameW / 2 + 5, frameH - 24);
      ctx.fill();
      // Ojos brillantes
      ctx.fillStyle = '#ffaa00';
      ctx.fillRect(frameW / 2 - 3, frameH - 28, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 28, 2, 2);
    });

    // Murciélago - negro con alas
    this.createEnemyCanvas('enemy-bat', frameW, frameH, (ctx) => {
      // Cuerpo pequeño
      ctx.fillStyle = '#2a2a3a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 10, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Alas extendidas
      ctx.fillStyle = '#3a3a4a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 12);
      ctx.quadraticCurveTo(frameW / 2 - 12, frameH - 20, frameW / 2 - 10, frameH - 8);
      ctx.quadraticCurveTo(frameW / 2 - 8, frameH - 6, frameW / 2 - 4, frameH - 8);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 4, frameH - 12);
      ctx.quadraticCurveTo(frameW / 2 + 12, frameH - 20, frameW / 2 + 10, frameH - 8);
      ctx.quadraticCurveTo(frameW / 2 + 8, frameH - 6, frameW / 2 + 4, frameH - 8);
      ctx.fill();
      // Dedos de las alas
      ctx.strokeStyle = '#2a2a3a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 10, frameH - 8);
      ctx.lineTo(frameW / 2 - 8, frameH - 16);
      ctx.moveTo(frameW / 2 - 10, frameH - 8);
      ctx.lineTo(frameW / 2 - 11, frameH - 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 10, frameH - 8);
      ctx.lineTo(frameW / 2 + 8, frameH - 16);
      ctx.moveTo(frameW / 2 + 10, frameH - 8);
      ctx.lineTo(frameW / 2 + 11, frameH - 14);
      ctx.stroke();
      // Cabeza
      ctx.fillStyle = '#2a2a3a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 16, 3, 0, Math.PI * 2);
      ctx.fill();
      // Orejas puntiagudas
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 2, frameH - 18);
      ctx.lineTo(frameW / 2 - 4, frameH - 24);
      ctx.lineTo(frameW / 2, frameH - 18);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2, frameH - 18);
      ctx.lineTo(frameW / 2 + 4, frameH - 24);
      ctx.lineTo(frameW / 2 + 2, frameH - 18);
      ctx.fill();
      // Ojos rojos
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(frameW / 2 - 2, frameH - 17, 1, 1);
      ctx.fillRect(frameW / 2 + 1, frameH - 17, 1, 1);
    });

    // Dragón - grande, escamoso, con alas
    this.createEnemyCanvas('enemy-dragon', frameW, frameH, (ctx) => {
      // Cuerpo
      ctx.fillStyle = '#8a2a2a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 12, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Escamas
      ctx.fillStyle = '#6a1a1a';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(frameW / 2 - 4 + i * 4, frameH - 14, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Patas
      ctx.fillStyle = '#7a2a2a';
      ctx.fillRect(frameW / 2 - 6, frameH - 8, 3, 6);
      ctx.fillRect(frameW / 2 + 3, frameH - 8, 3, 6);
      // Garras
      ctx.fillStyle = '#cccccc';
      ctx.fillRect(frameW / 2 - 7, frameH - 3, 1, 2);
      ctx.fillRect(frameW / 2 - 5, frameH - 3, 1, 2);
      ctx.fillRect(frameW / 2 + 4, frameH - 3, 1, 2);
      ctx.fillRect(frameW / 2 + 6, frameH - 3, 1, 2);
      // Alas
      ctx.fillStyle = '#aa4444';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 6, frameH - 14);
      ctx.lineTo(frameW / 2 - 14, frameH - 26);
      ctx.lineTo(frameW / 2 - 10, frameH - 18);
      ctx.lineTo(frameW / 2 - 12, frameH - 14);
      ctx.lineTo(frameW / 2 - 6, frameH - 10);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 6, frameH - 14);
      ctx.lineTo(frameW / 2 + 14, frameH - 26);
      ctx.lineTo(frameW / 2 + 10, frameH - 18);
      ctx.lineTo(frameW / 2 + 12, frameH - 14);
      ctx.lineTo(frameW / 2 + 6, frameH - 10);
      ctx.fill();
      // Cuello y cabeza
      ctx.fillStyle = '#8a2a2a';
      ctx.fillRect(frameW / 2 - 2, frameH - 22, 4, 8);
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 24, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cuernos
      ctx.fillStyle = '#4a4a4a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 3, frameH - 26);
      ctx.lineTo(frameW / 2 - 6, frameH - 32);
      ctx.lineTo(frameW / 2 - 2, frameH - 26);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 3, frameH - 26);
      ctx.lineTo(frameW / 2 + 6, frameH - 32);
      ctx.lineTo(frameW / 2 + 2, frameH - 26);
      ctx.fill();
      // Ojos amarillos
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(frameW / 2 - 2, frameH - 25, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 25, 2, 2);
      // Cola
      ctx.fillStyle = '#7a2a2a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 8, frameH - 12);
      ctx.quadraticCurveTo(frameW / 2 - 14, frameH - 10, frameW / 2 - 12, frameH - 6);
      ctx.lineTo(frameW / 2 - 8, frameH - 10);
      ctx.fill();
    });

    // ============ ENEMIGOS DE HIELO ============

    // Golem de Hielo - azul cristalino con picos de hielo
    this.createEnemyCanvas('enemy-ice-golem', frameW, frameH, (ctx) => {
      // Cuerpo masivo de hielo cristalino
      ctx.fillStyle = '#6aaacf';
      ctx.fillRect(frameW / 2 - 8, frameH - 24, 16, 18);
      // Cristales de hielo en el cuerpo
      ctx.fillStyle = '#8accef';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 24);
      ctx.lineTo(frameW / 2 - 7, frameH - 18);
      ctx.lineTo(frameW / 2 - 2, frameH - 16);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 4, frameH - 22);
      ctx.lineTo(frameW / 2 + 8, frameH - 16);
      ctx.lineTo(frameW / 2 + 2, frameH - 14);
      ctx.fill();
      // Brillos de hielo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(frameW / 2 - 5, frameH - 20, 2, 2);
      ctx.fillRect(frameW / 2 + 3, frameH - 18, 2, 2);
      ctx.fillRect(frameW / 2, frameH - 12, 1, 1);
      ctx.fillRect(frameW / 2 - 3, frameH - 14, 1, 1);
      // Piernas de hielo
      ctx.fillStyle = '#5a9abf';
      ctx.fillRect(frameW / 2 - 6, frameH - 8, 5, 6);
      ctx.fillRect(frameW / 2 + 1, frameH - 8, 5, 6);
      // Picos de hielo en piernas
      ctx.fillStyle = '#8accef';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 7, frameH - 6);
      ctx.lineTo(frameW / 2 - 10, frameH - 2);
      ctx.lineTo(frameW / 2 - 5, frameH - 4);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 7, frameH - 6);
      ctx.lineTo(frameW / 2 + 10, frameH - 2);
      ctx.lineTo(frameW / 2 + 5, frameH - 4);
      ctx.fill();
      // Brazos de hielo con picos
      ctx.fillStyle = '#6aaacf';
      ctx.fillRect(frameW / 2 - 12, frameH - 22, 5, 12);
      ctx.fillRect(frameW / 2 + 7, frameH - 22, 5, 12);
      // Picos en brazos
      ctx.fillStyle = '#8accef';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 12, frameH - 20);
      ctx.lineTo(frameW / 2 - 16, frameH - 18);
      ctx.lineTo(frameW / 2 - 12, frameH - 16);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 12, frameH - 20);
      ctx.lineTo(frameW / 2 + 16, frameH - 18);
      ctx.lineTo(frameW / 2 + 12, frameH - 16);
      ctx.fill();
      // Cabeza angular de hielo
      ctx.fillStyle = '#7abbdf';
      ctx.beginPath();
      ctx.moveTo(frameW / 2, frameH - 36);
      ctx.lineTo(frameW / 2 - 6, frameH - 26);
      ctx.lineTo(frameW / 2 + 6, frameH - 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(frameW / 2 - 5, frameH - 28, 10, 4);
      // Corona de picos de hielo grandes
      ctx.fillStyle = '#aaddff';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 5, frameH - 30);
      ctx.lineTo(frameW / 2 - 8, frameH - 40);
      ctx.lineTo(frameW / 2 - 2, frameH - 32);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2, frameH - 34);
      ctx.lineTo(frameW / 2, frameH - 44);
      ctx.lineTo(frameW / 2 + 3, frameH - 36);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 5, frameH - 30);
      ctx.lineTo(frameW / 2 + 8, frameH - 40);
      ctx.lineTo(frameW / 2 + 2, frameH - 32);
      ctx.fill();
      // Ojos brillantes cyan
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(frameW / 2 - 4, frameH - 30, 3, 3);
      ctx.fillRect(frameW / 2 + 1, frameH - 30, 3, 3);
      // Brillo en los ojos
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(frameW / 2 - 4, frameH - 30, 1, 1);
      ctx.fillRect(frameW / 2 + 1, frameH - 30, 1, 1);
      // Aura de escarcha
      ctx.strokeStyle = 'rgba(180, 220, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 16, 12, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Águila de Hielo - blanca/celeste con alas cristalinas
    this.createEnemyCanvas('enemy-ice-eagle', frameW, frameH, (ctx) => {
      // Cuerpo blanco azulado
      ctx.fillStyle = '#d0e8f8';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 12, 6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Alas de hielo extendidas - ala izquierda
      ctx.fillStyle = '#a0d0e8';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 14);
      ctx.lineTo(frameW / 2 - 12, frameH - 26);
      ctx.lineTo(frameW / 2 - 16, frameH - 24);
      ctx.lineTo(frameW / 2 - 18, frameH - 18);
      ctx.lineTo(frameW / 2 - 14, frameH - 14);
      ctx.lineTo(frameW / 2 - 10, frameH - 10);
      ctx.lineTo(frameW / 2 - 4, frameH - 10);
      ctx.closePath();
      ctx.fill();
      // Ala derecha
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 4, frameH - 14);
      ctx.lineTo(frameW / 2 + 12, frameH - 26);
      ctx.lineTo(frameW / 2 + 16, frameH - 24);
      ctx.lineTo(frameW / 2 + 18, frameH - 18);
      ctx.lineTo(frameW / 2 + 14, frameH - 14);
      ctx.lineTo(frameW / 2 + 10, frameH - 10);
      ctx.lineTo(frameW / 2 + 4, frameH - 10);
      ctx.closePath();
      ctx.fill();
      // Cristales de hielo brillantes en alas
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 10, frameH - 20);
      ctx.lineTo(frameW / 2 - 14, frameH - 24);
      ctx.lineTo(frameW / 2 - 12, frameH - 18);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 10, frameH - 20);
      ctx.lineTo(frameW / 2 + 14, frameH - 24);
      ctx.lineTo(frameW / 2 + 12, frameH - 18);
      ctx.fill();
      // Picos de hielo en las alas
      ctx.fillStyle = '#80c0ff';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 14, frameH - 22);
      ctx.lineTo(frameW / 2 - 18, frameH - 28);
      ctx.lineTo(frameW / 2 - 12, frameH - 20);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 14, frameH - 22);
      ctx.lineTo(frameW / 2 + 18, frameH - 28);
      ctx.lineTo(frameW / 2 + 12, frameH - 20);
      ctx.fill();
      // Plumas centrales brillantes
      ctx.fillStyle = '#e0f4ff';
      ctx.fillRect(frameW / 2 - 3, frameH - 16, 6, 4);
      // Cabeza blanca con cresta de hielo
      ctx.fillStyle = '#e8f4ff';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 20, 5, 0, Math.PI * 2);
      ctx.fill();
      // Cresta de hielo grande
      ctx.fillStyle = '#80c0ff';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 3, frameH - 24);
      ctx.lineTo(frameW / 2 - 2, frameH - 34);
      ctx.lineTo(frameW / 2, frameH - 28);
      ctx.lineTo(frameW / 2 + 2, frameH - 34);
      ctx.lineTo(frameW / 2 + 3, frameH - 24);
      ctx.fill();
      // Pico celeste afilado
      ctx.fillStyle = '#60a0d0';
      ctx.beginPath();
      ctx.moveTo(frameW / 2, frameH - 20);
      ctx.lineTo(frameW / 2 - 3, frameH - 18);
      ctx.lineTo(frameW / 2, frameH - 14);
      ctx.lineTo(frameW / 2 + 3, frameH - 18);
      ctx.closePath();
      ctx.fill();
      // Ojos cyan brillante
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(frameW / 2 - 3, frameH - 22, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 22, 2, 2);
      // Brillo en ojos
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(frameW / 2 - 3, frameH - 22, 1, 1);
      ctx.fillRect(frameW / 2 + 1, frameH - 22, 1, 1);
      // Garras de hielo
      ctx.fillStyle = '#80b0d0';
      ctx.fillRect(frameW / 2 - 3, frameH - 5, 2, 3);
      ctx.fillRect(frameW / 2 + 1, frameH - 5, 2, 3);
      // Aura de escarcha
      ctx.strokeStyle = 'rgba(200, 240, 255, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 14, 10, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Lobo de las Nieves - blanco con ojos azul hielo
    this.createEnemyCanvas('enemy-snow-wolf', frameW, frameH, (ctx) => {
      // Cuerpo horizontal blanco esponjoso
      ctx.fillStyle = '#e8f0f8';
      ctx.fillRect(4, frameH - 14, 16, 8);
      // Pelaje más oscuro en lomo
      ctx.fillStyle = '#d0dce8';
      ctx.fillRect(5, frameH - 16, 14, 3);
      // Cabeza
      ctx.fillStyle = '#e8f0f8';
      ctx.fillRect(16, frameH - 18, 7, 8);
      // Orejas puntiagudas
      ctx.fillStyle = '#d8e4f0';
      ctx.beginPath();
      ctx.moveTo(17, frameH - 18);
      ctx.lineTo(15, frameH - 26);
      ctx.lineTo(19, frameH - 18);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(21, frameH - 18);
      ctx.lineTo(24, frameH - 26);
      ctx.lineTo(23, frameH - 18);
      ctx.fill();
      // Interior de orejas
      ctx.fillStyle = '#c0d0e0';
      ctx.beginPath();
      ctx.moveTo(17, frameH - 18);
      ctx.lineTo(16, frameH - 22);
      ctx.lineTo(18, frameH - 18);
      ctx.fill();
      // Patas
      ctx.fillStyle = '#d8e4f0';
      ctx.fillRect(6, frameH - 8, 3, 6);
      ctx.fillRect(14, frameH - 8, 3, 6);
      // Cola esponjosa
      ctx.fillStyle = '#f0f4f8';
      ctx.beginPath();
      ctx.ellipse(3, frameH - 12, 5, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Hocico
      ctx.fillStyle = '#b0b8c0';
      ctx.fillRect(21, frameH - 14, 4, 3);
      // Nariz
      ctx.fillStyle = '#4a4a5a';
      ctx.fillRect(23, frameH - 14, 2, 2);
      // Ojos azul hielo brillantes
      ctx.fillStyle = '#40a0ff';
      ctx.fillRect(18, frameH - 16, 3, 3);
      // Brillo en ojo
      ctx.fillStyle = '#a0d0ff';
      ctx.fillRect(18, frameH - 16, 1, 1);
      // Pelaje en el pecho
      ctx.fillStyle = '#f4f8fc';
      ctx.fillRect(16, frameH - 12, 4, 4);
    });

    // Dragón de Escarcha - majestuoso, azul hielo con alas cristalinas
    this.createEnemyCanvas('enemy-frost-dragon', frameW, frameH, (ctx) => {
      // Cuerpo serpentino escamado
      ctx.fillStyle = '#4080b0';
      ctx.beginPath();
      ctx.ellipse(frameW / 2, frameH - 10, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Escamas brillantes
      ctx.fillStyle = '#60a0d0';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(frameW / 2 - 5 + i * 2, frameH - 12, 2, Math.PI, 0);
        ctx.fill();
      }
      // Alas grandes cristalinas - izquierda
      ctx.fillStyle = '#5090c0';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 6, frameH - 12);
      ctx.lineTo(frameW / 2 - 14, frameH - 30);
      ctx.lineTo(frameW / 2 - 18, frameH - 26);
      ctx.lineTo(frameW / 2 - 20, frameH - 18);
      ctx.lineTo(frameW / 2 - 14, frameH - 12);
      ctx.closePath();
      ctx.fill();
      // Ala derecha
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 6, frameH - 12);
      ctx.lineTo(frameW / 2 + 14, frameH - 30);
      ctx.lineTo(frameW / 2 + 18, frameH - 26);
      ctx.lineTo(frameW / 2 + 20, frameH - 18);
      ctx.lineTo(frameW / 2 + 14, frameH - 12);
      ctx.closePath();
      ctx.fill();
      // Membrana translúcida de las alas
      ctx.fillStyle = 'rgba(100, 180, 220, 0.3)';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 6, frameH - 12);
      ctx.lineTo(frameW / 2 - 12, frameH - 26);
      ctx.lineTo(frameW / 2 - 8, frameH - 10);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 6, frameH - 12);
      ctx.lineTo(frameW / 2 + 12, frameH - 26);
      ctx.lineTo(frameW / 2 + 8, frameH - 10);
      ctx.fill();
      // Cuello largo
      ctx.fillStyle = '#4080b0';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 3, frameH - 14);
      ctx.lineTo(frameW / 2 - 3, frameH - 28);
      ctx.lineTo(frameW / 2 + 3, frameH - 28);
      ctx.lineTo(frameW / 2 + 3, frameH - 14);
      ctx.fill();
      // Cabeza de dragón angular
      ctx.fillStyle = '#5090c0';
      ctx.beginPath();
      ctx.moveTo(frameW / 2, frameH - 38);
      ctx.lineTo(frameW / 2 - 5, frameH - 28);
      ctx.lineTo(frameW / 2 + 5, frameH - 28);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(frameW / 2 - 5, frameH - 30, 10, 4);
      // Cuernos de hielo grandes
      ctx.fillStyle = '#a0d0f0';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 30);
      ctx.lineTo(frameW / 2 - 8, frameH - 42);
      ctx.lineTo(frameW / 2 - 2, frameH - 32);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 4, frameH - 30);
      ctx.lineTo(frameW / 2 + 8, frameH - 42);
      ctx.lineTo(frameW / 2 + 2, frameH - 32);
      ctx.fill();
      // Ojos de dragón brillantes
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(frameW / 2 - 4, frameH - 34, 3, 3);
      ctx.fillRect(frameW / 2 + 1, frameH - 34, 3, 3);
      // Pupilas
      ctx.fillStyle = '#000066';
      ctx.fillRect(frameW / 2 - 3, frameH - 33, 1, 1);
      ctx.fillRect(frameW / 2 + 2, frameH - 33, 1, 1);
      // Cola con picos de hielo
      ctx.fillStyle = '#4080b0';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 7, frameH - 8);
      ctx.lineTo(frameW / 2 + 14, frameH - 4);
      ctx.lineTo(frameW / 2 + 18, frameH - 8);
      ctx.lineTo(frameW / 2 + 14, frameH - 6);
      ctx.lineTo(frameW / 2 + 7, frameH - 6);
      ctx.fill();
      // Pico de hielo en la cola
      ctx.fillStyle = '#a0d0f0';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 16, frameH - 8);
      ctx.lineTo(frameW / 2 + 22, frameH - 6);
      ctx.lineTo(frameW / 2 + 18, frameH - 4);
      ctx.fill();
      // Garras
      ctx.fillStyle = '#80b0d0';
      ctx.fillRect(frameW / 2 - 5, frameH - 4, 3, 2);
      ctx.fillRect(frameW / 2 + 2, frameH - 4, 3, 2);
      // Aliento de escarcha
      ctx.fillStyle = 'rgba(200, 240, 255, 0.4)';
      ctx.beginPath();
      ctx.moveTo(frameW / 2, frameH - 38);
      ctx.lineTo(frameW / 2 - 6, frameH - 46);
      ctx.lineTo(frameW / 2 + 6, frameH - 46);
      ctx.fill();
    });

    // ============ NPCs AMIGABLES ============

    // Herrero - musculoso con delantal marrón
    this.createNPCCanvas('npc-blacksmith', frameW, frameH, (ctx) => {
      // Piernas
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo ancho (musculoso)
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(frameW / 2 - 7, frameH - 24, 14, 14);
      // Delantal
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(frameW / 2 - 5, frameH - 20, 10, 12);
      // Brazos grandes
      ctx.fillStyle = '#dda080';
      ctx.fillRect(frameW / 2 - 10, frameH - 22, 4, 10);
      ctx.fillRect(frameW / 2 + 6, frameH - 22, 4, 10);
      // Cabeza
      ctx.fillStyle = '#dda080';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 6, 0, Math.PI * 2);
      ctx.fill();
      // Barba
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(frameW / 2 - 4, frameH - 26, 8, 4);
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 3, frameH - 30, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 30, 2, 2);
    });

    // Comerciante - con sombrero y bolsa
    this.createNPCCanvas('npc-merchant', frameW, frameH, (ctx) => {
      // Piernas
      ctx.fillStyle = '#2a4a6a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo (ropa elegante azul)
      ctx.fillStyle = '#4a6a8a';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 12, 12);
      // Bolsa de dinero
      ctx.fillStyle = '#8a6a2a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 + 8, frameH - 16, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Brazos
      ctx.fillStyle = '#4a6a8a';
      ctx.fillRect(frameW / 2 - 9, frameH - 20, 4, 8);
      ctx.fillRect(frameW / 2 + 5, frameH - 20, 4, 8);
      // Cabeza
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 5, 0, Math.PI * 2);
      ctx.fill();
      // Sombrero
      ctx.fillStyle = '#3a5a7a';
      ctx.fillRect(frameW / 2 - 6, frameH - 32, 12, 3);
      ctx.fillRect(frameW / 2 - 4, frameH - 36, 8, 5);
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 27, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 27, 2, 2);
      // Bigote
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(frameW / 2 - 3, frameH - 24, 6, 2);
    });

    // Tabernero - gordo con mandil blanco
    this.createNPCCanvas('npc-innkeeper', frameW, frameH, (ctx) => {
      // Piernas
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo ancho (gordo)
      ctx.fillStyle = '#6a8a4a';
      ctx.fillRect(frameW / 2 - 8, frameH - 24, 16, 14);
      // Mandil blanco
      ctx.fillStyle = '#dddddd';
      ctx.fillRect(frameW / 2 - 6, frameH - 18, 12, 10);
      // Brazos
      ctx.fillStyle = '#6a8a4a';
      ctx.fillRect(frameW / 2 - 11, frameH - 22, 4, 8);
      ctx.fillRect(frameW / 2 + 7, frameH - 22, 4, 8);
      // Cabeza
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 6, 0, Math.PI * 2);
      ctx.fill();
      // Mejillas sonrosadas
      ctx.fillStyle = '#ffaaaa';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 4, frameH - 26, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 4, frameH - 26, 2, 0, Math.PI * 2);
      ctx.fill();
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 3, frameH - 29, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 29, 2, 2);
      // Sonrisa
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 3, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });

    // Sacerdote - con túnica morada
    this.createNPCCanvas('npc-priest', frameW, frameH, (ctx) => {
      // Túnica larga (cubre piernas)
      ctx.fillStyle = '#6a4a7a';
      ctx.fillRect(frameW / 2 - 6, frameH - 24, 12, 22);
      // Detalles dorados
      ctx.fillStyle = '#cca030';
      ctx.fillRect(frameW / 2 - 1, frameH - 22, 2, 18);
      // Brazos
      ctx.fillStyle = '#6a4a7a';
      ctx.fillRect(frameW / 2 - 9, frameH - 22, 4, 10);
      ctx.fillRect(frameW / 2 + 5, frameH - 22, 4, 10);
      // Manos
      ctx.fillStyle = '#ffcc99';
      ctx.fillRect(frameW / 2 - 9, frameH - 14, 3, 4);
      ctx.fillRect(frameW / 2 + 6, frameH - 14, 3, 4);
      // Cabeza
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 5, 0, Math.PI * 2);
      ctx.fill();
      // Capucha/Mitra
      ctx.fillStyle = '#7a5a8a';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 5, frameH - 28);
      ctx.lineTo(frameW / 2, frameH - 38);
      ctx.lineTo(frameW / 2 + 5, frameH - 28);
      ctx.fill();
      // Cruz
      ctx.fillStyle = '#cca030';
      ctx.fillRect(frameW / 2 - 1, frameH - 36, 2, 6);
      ctx.fillRect(frameW / 2 - 2, frameH - 34, 4, 2);
      // Ojos cerrados (meditando)
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 28);
      ctx.lineTo(frameW / 2 - 2, frameH - 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 2, frameH - 28);
      ctx.lineTo(frameW / 2 + 4, frameH - 28);
      ctx.stroke();
    });

    // ============ NUEVOS NPCs ============

    // Guardia - armadura gris, casco, espada, capa roja
    this.createNPCCanvas('npc-guard', frameW, frameH, (ctx) => {
      // Piernas con armadura
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo con armadura
      ctx.fillStyle = '#6a6a6a';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 12, 12);
      // Capa roja
      ctx.fillStyle = '#8a2a2a';
      ctx.fillRect(frameW / 2 - 8, frameH - 20, 3, 14);
      ctx.fillRect(frameW / 2 + 5, frameH - 20, 3, 14);
      // Brazos con armadura
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(frameW / 2 - 10, frameH - 20, 4, 8);
      ctx.fillRect(frameW / 2 + 6, frameH - 20, 4, 8);
      // Espada
      ctx.fillStyle = '#aaaaaa';
      ctx.fillRect(frameW / 2 + 9, frameH - 24, 2, 16);
      ctx.fillStyle = '#8a6a2a';
      ctx.fillRect(frameW / 2 + 8, frameH - 10, 4, 3);
      // Cabeza con casco
      ctx.fillStyle = '#7a7a7a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 6, 0, Math.PI * 2);
      ctx.fill();
      // Visera del casco
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(frameW / 2 - 4, frameH - 28, 8, 3);
      // Cara visible
      ctx.fillStyle = '#ffcc99';
      ctx.fillRect(frameW / 2 - 3, frameH - 26, 6, 4);
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 25, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 25, 2, 2);
    });

    // Mago - túnica azul, capucha, bastón con orbe
    this.createNPCCanvas('npc-mage', frameW, frameH, (ctx) => {
      // Túnica larga azul
      ctx.fillStyle = '#2a4a8a';
      ctx.fillRect(frameW / 2 - 6, frameH - 24, 12, 22);
      // Estrellas doradas en túnica
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(frameW / 2 - 3, frameH - 18, 2, 2);
      ctx.fillRect(frameW / 2 + 2, frameH - 12, 2, 2);
      // Brazos
      ctx.fillStyle = '#2a4a8a';
      ctx.fillRect(frameW / 2 - 9, frameH - 22, 4, 10);
      ctx.fillRect(frameW / 2 + 5, frameH - 22, 4, 10);
      // Bastón
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(frameW / 2 - 11, frameH - 32, 2, 24);
      // Orbe del bastón
      ctx.fillStyle = '#4a8aff';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 10, frameH - 34, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#aaccff';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 11, frameH - 35, 1, 0, Math.PI * 2);
      ctx.fill();
      // Cabeza
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 5, 0, Math.PI * 2);
      ctx.fill();
      // Capucha
      ctx.fillStyle = '#1a3a7a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 30, 6, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(frameW / 2 - 6, frameH - 30, 12, 4);
      // Barba blanca
      ctx.fillStyle = '#dddddd';
      ctx.fillRect(frameW / 2 - 3, frameH - 25, 6, 4);
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 29, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 29, 2, 2);
    });

    // Noble - ropa púrpura con oro, corona pequeña
    this.createNPCCanvas('npc-noble', frameW, frameH, (ctx) => {
      // Piernas elegantes
      ctx.fillStyle = '#3a2a5a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo con ropa elegante
      ctx.fillStyle = '#5a3a7a';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 12, 12);
      // Detalles dorados
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(frameW / 2 - 1, frameH - 22, 2, 10);
      ctx.fillRect(frameW / 2 - 6, frameH - 14, 12, 2);
      // Brazos
      ctx.fillStyle = '#5a3a7a';
      ctx.fillRect(frameW / 2 - 9, frameH - 20, 4, 8);
      ctx.fillRect(frameW / 2 + 5, frameH - 20, 4, 8);
      // Manos con guantes
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(frameW / 2 - 9, frameH - 14, 3, 3);
      ctx.fillRect(frameW / 2 + 6, frameH - 14, 3, 3);
      // Cabeza
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 5, 0, Math.PI * 2);
      ctx.fill();
      // Corona
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(frameW / 2 - 4, frameH - 34, 8, 3);
      ctx.fillRect(frameW / 2 - 4, frameH - 36, 2, 2);
      ctx.fillRect(frameW / 2 - 1, frameH - 37, 2, 3);
      ctx.fillRect(frameW / 2 + 2, frameH - 36, 2, 2);
      // Pelo
      ctx.fillStyle = '#3a3a3a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 4, Math.PI, Math.PI * 2);
      ctx.fill();
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 27, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 27, 2, 2);
      // Bigote elegante
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(frameW / 2 - 3, frameH - 24, 6, 1);
    });

    // Campesino - ropa beige simple, sombrero de paja
    this.createNPCCanvas('npc-peasant', frameW, frameH, (ctx) => {
      // Piernas con pantalón marrón
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo con camisa beige
      ctx.fillStyle = '#c4a060';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 12, 12);
      // Parche
      ctx.fillStyle = '#8a7050';
      ctx.fillRect(frameW / 2 + 2, frameH - 18, 3, 3);
      // Brazos
      ctx.fillStyle = '#c4a060';
      ctx.fillRect(frameW / 2 - 9, frameH - 20, 4, 8);
      ctx.fillRect(frameW / 2 + 5, frameH - 20, 4, 8);
      // Manos
      ctx.fillStyle = '#dda080';
      ctx.fillRect(frameW / 2 - 9, frameH - 14, 3, 4);
      ctx.fillRect(frameW / 2 + 6, frameH - 14, 3, 4);
      // Cabeza
      ctx.fillStyle = '#dda080';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 5, 0, Math.PI * 2);
      ctx.fill();
      // Sombrero de paja
      ctx.fillStyle = '#d4a040';
      ctx.fillRect(frameW / 2 - 7, frameH - 32, 14, 3);
      ctx.fillRect(frameW / 2 - 4, frameH - 36, 8, 5);
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 27, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 27, 2, 2);
      // Sonrisa simple
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 24, 2, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });

    // Guerrero - armadura bronce, capa verde, hacha
    this.createNPCCanvas('npc-warrior', frameW, frameH, (ctx) => {
      // Piernas musculosas
      ctx.fillStyle = '#4a3a2a';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 5, 10);
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 5, 10);
      // Cuerpo con armadura bronce
      ctx.fillStyle = '#8a6a3a';
      ctx.fillRect(frameW / 2 - 7, frameH - 24, 14, 14);
      // Detalles de armadura
      ctx.fillStyle = '#6a4a2a';
      ctx.fillRect(frameW / 2 - 1, frameH - 22, 2, 10);
      // Capa verde
      ctx.fillStyle = '#2a5a2a';
      ctx.fillRect(frameW / 2 - 9, frameH - 22, 3, 16);
      ctx.fillRect(frameW / 2 + 6, frameH - 22, 3, 16);
      // Brazos grandes
      ctx.fillStyle = '#dda080';
      ctx.fillRect(frameW / 2 - 11, frameH - 22, 4, 10);
      ctx.fillRect(frameW / 2 + 7, frameH - 22, 4, 10);
      // Hacha
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(frameW / 2 + 10, frameH - 30, 2, 20);
      ctx.fillStyle = '#888888';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 12, frameH - 28);
      ctx.lineTo(frameW / 2 + 18, frameH - 24);
      ctx.lineTo(frameW / 2 + 12, frameH - 20);
      ctx.fill();
      // Cabeza
      ctx.fillStyle = '#dda080';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 6, 0, Math.PI * 2);
      ctx.fill();
      // Pelo corto
      ctx.fillStyle = '#4a3a1a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 30, 5, Math.PI, Math.PI * 2);
      ctx.fill();
      // Barba corta
      ctx.fillStyle = '#4a3a1a';
      ctx.fillRect(frameW / 2 - 4, frameH - 25, 8, 3);
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 3, frameH - 29, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 29, 2, 2);
    });

    // Niño - 60% escala, ropa colorida
    this.createNPCCanvas('npc-child', frameW, frameH, (ctx) => {
      // Más pequeño, centrado más abajo
      const scale = 0.7;
      const offsetY = 6;
      // Piernas cortas
      ctx.fillStyle = '#4a4a6a';
      ctx.fillRect(frameW / 2 - 3, frameH - 8 - offsetY, 3, 6);
      ctx.fillRect(frameW / 2, frameH - 8 - offsetY, 3, 6);
      // Cuerpo pequeño colorido
      ctx.fillStyle = '#ff6666';
      ctx.fillRect(frameW / 2 - 4, frameH - 14 - offsetY, 8, 8);
      // Brazos cortos
      ctx.fillStyle = '#ff6666';
      ctx.fillRect(frameW / 2 - 6, frameH - 13 - offsetY, 3, 5);
      ctx.fillRect(frameW / 2 + 3, frameH - 13 - offsetY, 3, 5);
      // Manos
      ctx.fillStyle = '#ffcc99';
      ctx.fillRect(frameW / 2 - 6, frameH - 9 - offsetY, 2, 3);
      ctx.fillRect(frameW / 2 + 4, frameH - 9 - offsetY, 2, 3);
      // Cabeza grande (proporción de niño)
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 18 - offsetY, 5, 0, Math.PI * 2);
      ctx.fill();
      // Pelo
      ctx.fillStyle = '#6a4a2a';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 20 - offsetY, 4, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(frameW / 2 - 4, frameH - 20 - offsetY, 8, 3);
      // Ojos grandes (proporción de niño)
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 3, frameH - 19 - offsetY, 2, 3);
      ctx.fillRect(frameW / 2 + 1, frameH - 19 - offsetY, 2, 3);
      // Mejillas sonrosadas
      ctx.fillStyle = '#ffaaaa';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 3, frameH - 16 - offsetY, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 3, frameH - 16 - offsetY, 1, 0, Math.PI * 2);
      ctx.fill();
    });

    // Anciano - túnica gris, barba blanca larga, bastón
    this.createNPCCanvas('npc-elder', frameW, frameH, (ctx) => {
      // Túnica gris larga
      ctx.fillStyle = '#7a7a7a';
      ctx.fillRect(frameW / 2 - 6, frameH - 24, 12, 22);
      // Cinto
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(frameW / 2 - 6, frameH - 14, 12, 2);
      // Brazos
      ctx.fillStyle = '#7a7a7a';
      ctx.fillRect(frameW / 2 - 9, frameH - 22, 4, 10);
      ctx.fillRect(frameW / 2 + 5, frameH - 22, 4, 10);
      // Bastón de caminar
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(frameW / 2 + 8, frameH - 28, 2, 24);
      // Cabeza
      ctx.fillStyle = '#eecc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 5, 0, Math.PI * 2);
      ctx.fill();
      // Pelo blanco
      ctx.fillStyle = '#dddddd';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 30, 4, Math.PI * 0.8, Math.PI * 2.2);
      ctx.fill();
      // Barba blanca larga
      ctx.fillStyle = '#eeeeee';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 26);
      ctx.lineTo(frameW / 2, frameH - 18);
      ctx.lineTo(frameW / 2 + 4, frameH - 26);
      ctx.fill();
      // Ojos sabios (entrecerrados)
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 4, frameH - 28);
      ctx.lineTo(frameW / 2 - 1, frameH - 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 1, frameH - 28);
      ctx.lineTo(frameW / 2 + 4, frameH - 28);
      ctx.stroke();
    });

    // Curandera - vestido blanco con cruz roja
    this.createNPCCanvas('npc-healer', frameW, frameH, (ctx) => {
      // Vestido blanco largo
      ctx.fillStyle = '#eeeeee';
      ctx.fillRect(frameW / 2 - 6, frameH - 24, 12, 22);
      // Cruz roja en el pecho
      ctx.fillStyle = '#cc2222';
      ctx.fillRect(frameW / 2 - 1, frameH - 20, 2, 6);
      ctx.fillRect(frameW / 2 - 3, frameH - 18, 6, 2);
      // Brazos
      ctx.fillStyle = '#eeeeee';
      ctx.fillRect(frameW / 2 - 9, frameH - 22, 4, 10);
      ctx.fillRect(frameW / 2 + 5, frameH - 22, 4, 10);
      // Manos
      ctx.fillStyle = '#ffcc99';
      ctx.fillRect(frameW / 2 - 9, frameH - 14, 3, 4);
      ctx.fillRect(frameW / 2 + 6, frameH - 14, 3, 4);
      // Cabeza
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 28, 5, 0, Math.PI * 2);
      ctx.fill();
      // Cofia blanca
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 30, 5, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(frameW / 2 - 5, frameH - 30, 10, 2);
      // Cruz en la cofia
      ctx.fillStyle = '#cc2222';
      ctx.fillRect(frameW / 2 - 1, frameH - 34, 2, 4);
      ctx.fillRect(frameW / 2 - 2, frameH - 32, 4, 2);
      // Ojos amables
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 28, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 28, 2, 2);
      // Sonrisa
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 25, 2, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });

    // Pescador - chaleco azul, sombrero, caña de pescar
    this.createNPCCanvas('npc-fisherman', frameW, frameH, (ctx) => {
      // Piernas con pantalón arremangado
      ctx.fillStyle = '#5a5a3a';
      ctx.fillRect(frameW / 2 - 5, frameH - 10, 4, 8);
      ctx.fillRect(frameW / 2 + 1, frameH - 10, 4, 8);
      // Cuerpo con chaleco azul
      ctx.fillStyle = '#4a6a8a';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 12, 14);
      // Camisa debajo
      ctx.fillStyle = '#ccccaa';
      ctx.fillRect(frameW / 2 - 4, frameH - 20, 8, 10);
      // Brazos
      ctx.fillStyle = '#dda080';
      ctx.fillRect(frameW / 2 - 9, frameH - 20, 4, 8);
      ctx.fillRect(frameW / 2 + 5, frameH - 20, 4, 8);
      // Caña de pescar
      ctx.fillStyle = '#6a5a3a';
      ctx.fillRect(frameW / 2 - 11, frameH - 34, 2, 28);
      // Hilo
      ctx.strokeStyle = '#aaaaaa';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(frameW / 2 - 10, frameH - 34);
      ctx.lineTo(frameW / 2 - 6, frameH - 28);
      ctx.stroke();
      // Cabeza
      ctx.fillStyle = '#dda080';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 5, 0, Math.PI * 2);
      ctx.fill();
      // Sombrero de pescador
      ctx.fillStyle = '#5a5a4a';
      ctx.fillRect(frameW / 2 - 6, frameH - 32, 12, 2);
      ctx.fillRect(frameW / 2 - 4, frameH - 36, 8, 5);
      // Barba de pocos días
      ctx.fillStyle = '#8a8a8a';
      ctx.fillRect(frameW / 2 - 3, frameH - 24, 6, 2);
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 27, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 27, 2, 2);
    });

    // Bardo - ropa colorida, sombrero con pluma, laúd
    this.createNPCCanvas('npc-bard', frameW, frameH, (ctx) => {
      // Piernas con medias bicolor
      ctx.fillStyle = '#cc4444';
      ctx.fillRect(frameW / 2 - 5, frameH - 12, 4, 10);
      ctx.fillStyle = '#44cc44';
      ctx.fillRect(frameW / 2 + 1, frameH - 12, 4, 10);
      // Cuerpo con jubón colorido
      ctx.fillStyle = '#cc8844';
      ctx.fillRect(frameW / 2 - 6, frameH - 22, 6, 12);
      ctx.fillStyle = '#4488cc';
      ctx.fillRect(frameW / 2, frameH - 22, 6, 12);
      // Brazos
      ctx.fillStyle = '#cc8844';
      ctx.fillRect(frameW / 2 - 9, frameH - 20, 4, 8);
      ctx.fillStyle = '#4488cc';
      ctx.fillRect(frameW / 2 + 5, frameH - 20, 4, 8);
      // Laúd
      ctx.fillStyle = '#8a6a4a';
      ctx.beginPath();
      ctx.ellipse(frameW / 2 - 8, frameH - 14, 4, 6, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(frameW / 2 - 10, frameH - 24, 2, 10);
      // Cabeza
      ctx.fillStyle = '#ffcc99';
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 26, 5, 0, Math.PI * 2);
      ctx.fill();
      // Sombrero con pluma
      ctx.fillStyle = '#6a2a6a';
      ctx.fillRect(frameW / 2 - 5, frameH - 32, 10, 3);
      ctx.fillRect(frameW / 2 - 3, frameH - 36, 6, 5);
      // Pluma
      ctx.fillStyle = '#ff4444';
      ctx.beginPath();
      ctx.moveTo(frameW / 2 + 3, frameH - 36);
      ctx.lineTo(frameW / 2 + 8, frameH - 42);
      ctx.lineTo(frameW / 2 + 5, frameH - 36);
      ctx.fill();
      // Pelo ondulado
      ctx.fillStyle = '#4a3a1a';
      ctx.beginPath();
      ctx.arc(frameW / 2 - 3, frameH - 28, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(frameW / 2 + 3, frameH - 28, 2, 0, Math.PI * 2);
      ctx.fill();
      // Ojos
      ctx.fillStyle = '#000000';
      ctx.fillRect(frameW / 2 - 2, frameH - 27, 2, 2);
      ctx.fillRect(frameW / 2 + 1, frameH - 27, 2, 2);
      // Sonrisa
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(frameW / 2, frameH - 24, 2, 0.2, Math.PI - 0.2);
      ctx.stroke();
    });
  }

  private createEnemyCanvas(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): void {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(w / 2, h - 2, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    draw(ctx);

    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, canvas);
  }

  private createNPCCanvas(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): void {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(w / 2, h - 2, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    draw(ctx);

    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, canvas);
  }

  private createItemAndSpellIcons(): void {
    const iconSize = 32;

    // Crear íconos de items
    const itemIconTypes = getAllItemIconTypes();
    let loadedCount = 0;

    itemIconTypes.forEach((iconType: ItemIconType) => {
      const key = `item-${iconType}`;
      const dataUrl = getItemIconDataUrl(iconType);
      this.createIconFromSvgSync(key, dataUrl, iconSize);
      loadedCount++;
    });

    // Crear íconos de hechizos
    const spellIconTypes = getAllSpellIconTypes();
    spellIconTypes.forEach((iconType: SpellIconType) => {
      const key = `spell-${iconType}`;
      const dataUrl = getSpellIconDataUrl(iconType);
      this.createIconFromSvgSync(key, dataUrl, iconSize);
      loadedCount++;
    });

  }

  private createIconFromSvgSync(key: string, dataUrl: string, size: number): void {
    // Crear canvas
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    // Crear imagen y configurar onload ANTES de establecer src
    const img = new Image();

    // Para data URLs, la carga es síncrona en la mayoría de navegadores
    // pero usamos onload para asegurar compatibilidad
    img.onload = () => {
      ctx.drawImage(img, 0, 0, size, size);
      // Actualizar la textura después de dibujar
      if (this.textures.exists(key)) {
        this.textures.remove(key);
      }
      this.textures.addCanvas(key, canvas);
    };

    img.onerror = () => {
      gameLogger.warn(`Failed to load icon: ${key}`);
      // Crear un placeholder
      ctx.fillStyle = '#404040';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#808080';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('?', size / 2, size / 2 + 6);

      if (this.textures.exists(key)) {
        this.textures.remove(key);
      }
      this.textures.addCanvas(key, canvas);
    };

    // Establecer src después de configurar los handlers
    img.src = dataUrl;

    // Para data URLs base64, la imagen debería estar disponible inmediatamente
    // Pero si no está complete, al menos tenemos el canvas creado
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, size, size);
      if (this.textures.exists(key)) {
        this.textures.remove(key);
      }
      this.textures.addCanvas(key, canvas);
    }
  }
}
