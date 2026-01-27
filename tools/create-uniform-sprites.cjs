#!/usr/bin/env node
/**
 * Script para crear sprite sheets uniformes a partir de los originales
 * Detecta frames, los reorganiza en un grid uniforme y genera el JSON atlas
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Configuración de sprites a procesar
const SPRITES_CONFIG = {
  bear: {
    input: 'bear.png',
    output: 'bear-uniform.png',
    atlas: 'bear-auto.json',
    rows: [
      { name: 'south', sourceRow: 0, frames: 6 },
      { name: 'north', sourceRow: 1, frames: 6 },
      { name: 'east', sourceRow: 2, frames: 6 },
      { name: 'west', sourceRow: 3, frames: 6 }
    ],
    frameIndex: 0 // Start from 0
  },
  skeleton: {
    input: 'skeleton.png',
    output: 'skeleton-uniform.png',
    atlas: 'skeleton-auto.json',
    rows: [
      { name: 'south', sourceRow: 0, frames: 6 },
      { name: 'north', sourceRow: 1, frames: 6 },
      { name: 'east', sourceRow: 2, frames: 6 },
      { name: 'west', sourceRow: 3, frames: 6 }
    ],
    frameIndex: 0
  },
  zombie: {
    input: 'zombie.png',
    output: 'zombie-uniform.png',
    atlas: 'zombie-auto.json',
    rows: [
      { name: 'south', sourceRow: 0, frames: 6 },
      { name: 'north', sourceRow: 1, frames: 6 },
      { name: 'east', sourceRow: 2, frames: 6 },
      { name: 'west', sourceRow: 3, frames: 6 }
    ],
    frameIndex: 0
  },
  goblin: {
    input: 'goblin.png',
    output: 'goblin-uniform.png',
    atlas: 'goblin-auto.json',
    rows: [
      { name: 'south', sourceRow: 0, frames: 6 },
      { name: 'north', sourceRow: 1, frames: 6 },
      { name: 'east', sourceRow: 2, frames: 6 },
      { name: 'west', sourceRow: 3, frames: 6 }
    ],
    frameIndex: 0
  },
  spider: {
    input: 'spider.png',
    output: 'spider-uniform.png',
    atlas: 'spider-auto.json',
    rows: [
      { name: 'south', sourceRow: 0, frames: 5 },
      { name: 'north', sourceRow: 1, frames: 5 },
      { name: 'east', sourceRow: 2, frames: 5 },
      { name: 'west', sourceRow: 3, frames: 5 }
    ],
    frameIndex: 1 // Spider uses 1-5
  },
  'spider-black': {
    input: 'spider-black.png',
    output: 'spider-black-uniform.png',
    atlas: 'spider-black-auto.json',
    rows: [
      { name: 'south', sourceRow: 0, frames: 5 },
      { name: 'north', sourceRow: 1, frames: 5 },
      { name: 'east', sourceRow: 2, frames: 5 },
      { name: 'west', sourceRow: 3, frames: 5 }
    ],
    frameIndex: 1
  }
};

const CREATURES_PATH = path.join(__dirname, '../public/assets/creatures');

async function detectRows(imagePath) {
  const image = sharp(imagePath);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const rows = [];
  let currentRow = null;

  for (let y = 0; y < height; y++) {
    let rowHasContent = false;
    let minX = width, maxX = 0;

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const alpha = channels === 4 ? data[idx + 3] : 255;

      if (alpha > 20) {
        rowHasContent = true;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
      }
    }

    if (rowHasContent) {
      if (!currentRow) {
        currentRow = { startY: y, endY: y, minX, maxX };
      } else {
        currentRow.endY = y;
        currentRow.minX = Math.min(currentRow.minX, minX);
        currentRow.maxX = Math.max(currentRow.maxX, maxX);
      }
    } else if (currentRow && (y - currentRow.endY) > 3) {
      if (currentRow.endY - currentRow.startY > 15) {
        rows.push(currentRow);
      }
      currentRow = null;
    }
  }

  if (currentRow && currentRow.endY - currentRow.startY > 15) {
    rows.push(currentRow);
  }

  return { rows, width, height, channels, data };
}

async function detectSpritesInRow(data, width, channels, row) {
  const sprites = [];
  let currentSprite = null;

  for (let x = 0; x < width; x++) {
    let colHasContent = false;

    for (let y = row.startY; y <= row.endY; y++) {
      const idx = (y * width + x) * channels;
      const alpha = channels === 4 ? data[idx + 3] : 255;

      if (alpha > 20) {
        colHasContent = true;
        break;
      }
    }

    if (colHasContent) {
      if (!currentSprite) {
        currentSprite = { startX: x, endX: x };
      } else {
        currentSprite.endX = x;
      }
    } else if (currentSprite && (x - currentSprite.endX) > 3) {
      if (currentSprite.endX - currentSprite.startX > 15) {
        sprites.push(currentSprite);
      }
      currentSprite = null;
    }
  }

  if (currentSprite && currentSprite.endX - currentSprite.startX > 15) {
    sprites.push(currentSprite);
  }

  return sprites;
}

async function processSprite(name, config) {
  console.log(`\n=== Procesando: ${name} ===`);

  const inputPath = path.join(CREATURES_PATH, config.input);
  const outputPath = path.join(CREATURES_PATH, config.output);
  const atlasPath = path.join(CREATURES_PATH, config.atlas);

  // Detectar filas y sprites
  const { rows, width, height, channels, data } = await detectRows(inputPath);
  console.log(`Filas detectadas: ${rows.length}`);

  // Analizar cada fila configurada
  const allFrames = [];
  let maxFrameWidth = 0;
  let maxFrameHeight = 0;

  for (const rowConfig of config.rows) {
    if (rowConfig.sourceRow >= rows.length) {
      console.log(`  Advertencia: Fila ${rowConfig.sourceRow} no existe para ${rowConfig.name}`);
      continue;
    }

    const row = rows[rowConfig.sourceRow];
    const sprites = await detectSpritesInRow(data, width, channels, row);
    console.log(`  ${rowConfig.name}: ${sprites.length} sprites en fila ${rowConfig.sourceRow}`);

    const framesToUse = Math.min(sprites.length, rowConfig.frames);

    for (let i = 0; i < framesToUse; i++) {
      const sprite = sprites[i];
      const frameWidth = sprite.endX - sprite.startX + 1;
      const frameHeight = row.endY - row.startY + 1;

      maxFrameWidth = Math.max(maxFrameWidth, frameWidth);
      maxFrameHeight = Math.max(maxFrameHeight, frameHeight);

      allFrames.push({
        direction: rowConfig.name,
        index: config.frameIndex + i,
        sourceX: sprite.startX,
        sourceY: row.startY,
        sourceW: frameWidth,
        sourceH: frameHeight
      });
    }
  }

  // Agregar padding
  const frameWidth = maxFrameWidth + 4;
  const frameHeight = maxFrameHeight + 4;
  const framesPerRow = Math.max(...config.rows.map(r => r.frames));
  const numRows = config.rows.length;

  console.log(`  Frame uniforme: ${frameWidth}x${frameHeight}`);
  console.log(`  Grid: ${framesPerRow} cols x ${numRows} rows`);

  // Crear nueva imagen
  const newWidth = framesPerRow * frameWidth;
  const newHeight = numRows * frameHeight;

  // Crear canvas transparente
  const composites = [];

  // Generar atlas JSON
  const atlasFrames = {};

  for (const frame of allFrames) {
    const rowIndex = config.rows.findIndex(r => r.name === frame.direction);
    const colIndex = frame.index - config.frameIndex;

    const destX = colIndex * frameWidth + Math.floor((frameWidth - frame.sourceW) / 2);
    const destY = rowIndex * frameHeight + Math.floor((frameHeight - frame.sourceH) / 2);

    // Extraer frame de la imagen original
    composites.push({
      input: inputPath,
      left: destX,
      top: destY,
      extract: {
        left: frame.sourceX,
        top: frame.sourceY,
        width: frame.sourceW,
        height: frame.sourceH
      }
    });

    // Agregar al atlas (coordenadas del frame completo, no del sprite recortado)
    const frameName = `${frame.direction}_${frame.index}`;
    atlasFrames[frameName] = {
      frame: {
        x: colIndex * frameWidth,
        y: rowIndex * frameHeight,
        w: frameWidth,
        h: frameHeight
      }
    };
  }

  // Crear imagen con sharp
  try {
    // Primero extraer cada frame y luego componerlos
    const frameBuffers = [];

    for (const frame of allFrames) {
      const buffer = await sharp(inputPath)
        .extract({
          left: frame.sourceX,
          top: frame.sourceY,
          width: frame.sourceW,
          height: frame.sourceH
        })
        .toBuffer();

      const rowIndex = config.rows.findIndex(r => r.name === frame.direction);
      const colIndex = frame.index - config.frameIndex;

      frameBuffers.push({
        input: buffer,
        left: colIndex * frameWidth + Math.floor((frameWidth - frame.sourceW) / 2),
        top: rowIndex * frameHeight + Math.floor((frameHeight - frame.sourceH) / 2)
      });
    }

    await sharp({
      create: {
        width: newWidth,
        height: newHeight,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
    .composite(frameBuffers)
    .png()
    .toFile(outputPath);

    console.log(`  Imagen guardada: ${outputPath}`);
  } catch (err) {
    console.error(`  Error creando imagen: ${err.message}`);
  }

  // Guardar atlas JSON
  const atlas = {
    frames: atlasFrames,
    meta: {
      image: config.output,
      size: { w: newWidth, h: newHeight },
      scale: 1
    }
  };

  fs.writeFileSync(atlasPath, JSON.stringify(atlas, null, 2));
  console.log(`  Atlas guardado: ${atlasPath}`);

  return { frameWidth, frameHeight, newWidth, newHeight };
}

async function main() {
  console.log('=== Creador de Sprite Sheets Uniformes ===\n');

  const spriteName = process.argv[2];

  if (spriteName && SPRITES_CONFIG[spriteName]) {
    await processSprite(spriteName, SPRITES_CONFIG[spriteName]);
  } else if (!spriteName || spriteName === 'all') {
    for (const [name, config] of Object.entries(SPRITES_CONFIG)) {
      await processSprite(name, config);
    }
  } else {
    console.log('Uso: node create-uniform-sprites.cjs [nombre|all]');
    console.log('Sprites disponibles:', Object.keys(SPRITES_CONFIG).join(', '));
  }
}

main().catch(console.error);
