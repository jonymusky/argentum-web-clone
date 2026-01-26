#!/usr/bin/env node
/**
 * Script para analizar spritesheets y encontrar las dimensiones de los frames
 * Usa sharp para procesar la imagen y detectar los bounds de cada sprite
 */

const sharp = require('sharp');
const path = require('path');

const SPRITE_PATH = path.join(__dirname, '../public/assets/creatures/wolf.png');

async function analyzeSprite() {
  console.log('Analizando:', SPRITE_PATH);

  const image = sharp(SPRITE_PATH);
  const metadata = await image.metadata();

  console.log('\n=== Metadata ===');
  console.log(`Dimensiones: ${metadata.width}x${metadata.height}`);
  console.log(`Formato: ${metadata.format}`);
  console.log(`Canales: ${metadata.channels}`);

  // Obtener datos raw de la imagen
  const { data, info } = await image
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const channels = info.channels;

  console.log('\n=== Buscando sprites (pixels no transparentes) ===');

  // Encontrar bounds de contenido por fila
  const rows = [];
  let currentRow = null;

  for (let y = 0; y < height; y++) {
    let rowHasContent = false;
    let minX = width;
    let maxX = 0;

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const alpha = channels === 4 ? data[idx + 3] : 255;

      if (alpha > 10) { // Pixel no transparente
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
    } else if (currentRow) {
      // Gap encontrado, guardar fila actual
      const rowHeight = currentRow.endY - currentRow.startY + 1;
      if (rowHeight > 10) { // Ignorar ruido
        rows.push(currentRow);
      }
      currentRow = null;
    }
  }

  if (currentRow) {
    const rowHeight = currentRow.endY - currentRow.startY + 1;
    if (rowHeight > 10) {
      rows.push(currentRow);
    }
  }

  console.log(`\nFilas de sprites encontradas: ${rows.length}`);
  rows.forEach((row, i) => {
    const h = row.endY - row.startY + 1;
    const w = row.maxX - row.minX + 1;
    console.log(`  Fila ${i}: Y=${row.startY}-${row.endY} (h=${h}), X=${row.minX}-${row.maxX} (w=${w})`);
  });

  // Analizar la primera fila para encontrar sprites individuales
  if (rows.length > 0) {
    console.log('\n=== Analizando primera fila para encontrar sprites individuales ===');
    const firstRow = rows[0];

    // Buscar columnas con contenido en la primera fila
    const sprites = [];
    let currentSprite = null;

    for (let x = 0; x < width; x++) {
      let colHasContent = false;

      for (let y = firstRow.startY; y <= firstRow.endY; y++) {
        const idx = (y * width + x) * channels;
        const alpha = channels === 4 ? data[idx + 3] : 255;

        if (alpha > 10) {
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
      } else if (currentSprite) {
        const spriteWidth = currentSprite.endX - currentSprite.startX + 1;
        if (spriteWidth > 15) { // Ignorar ruido
          sprites.push(currentSprite);
        }
        currentSprite = null;
      }
    }

    if (currentSprite) {
      const spriteWidth = currentSprite.endX - currentSprite.startX + 1;
      if (spriteWidth > 15) {
        sprites.push(currentSprite);
      }
    }

    console.log(`Sprites en fila 0: ${sprites.length}`);
    sprites.forEach((sprite, i) => {
      const w = sprite.endX - sprite.startX + 1;
      console.log(`  Sprite ${i}: X=${sprite.startX}-${sprite.endX} (w=${w})`);
    });

    // Calcular dimensiones recomendadas
    if (sprites.length > 1) {
      const avgWidth = sprites.reduce((sum, s) => sum + (s.endX - s.startX + 1), 0) / sprites.length;
      const spacing = sprites.length > 1 ? sprites[1].startX - sprites[0].endX - 1 : 0;
      const margin = sprites[0].startX;
      const frameHeight = firstRow.endY - firstRow.startY + 1;

      console.log('\n=== CONFIGURACION RECOMENDADA ===');
      console.log(`frameWidth: ${Math.ceil(avgWidth)}`);
      console.log(`frameHeight: ${Math.ceil(frameHeight)}`);
      console.log(`margin: ${margin}`);
      console.log(`spacing: ${Math.max(0, spacing)}`);
      console.log(`framesPerRow: ${sprites.length}`);

      // Calcular frameWidth + spacing para tener frames uniformes
      if (sprites.length > 1) {
        const totalWidth = sprites[sprites.length - 1].endX - sprites[0].startX + 1;
        const uniformFrameWidth = Math.ceil(totalWidth / sprites.length);
        console.log(`\nAlternativa (frames uniformes incluyendo spacing):`);
        console.log(`frameWidth: ${uniformFrameWidth}`);
        console.log(`frameHeight: ${Math.ceil(frameHeight)}`);
        console.log(`margin: ${margin}`);
        console.log(`spacing: 0`);
      }
    }
  }
}

analyzeSprite().catch(console.error);
