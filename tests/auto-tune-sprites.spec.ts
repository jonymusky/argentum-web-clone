/**
 * Auto-tune sprite configurations
 *
 * Este script prueba automáticamente diferentes configuraciones de frames
 * hasta encontrar una que muestre sprites correctamente.
 *
 * Uso:
 *   npm run dev  # En otra terminal
 *   SPRITE=wolf npx playwright test tests/auto-tune-sprites.spec.ts --headed
 */

import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CREATURES_DIR = path.join(__dirname, '../public/assets/creatures');
const TOOLS_DIR = path.join(__dirname, '../tools');

interface FrameAnalysis {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fillRatio: number;
  distinctRegions: number;
  isValid: boolean;
}

test.describe('Auto-tune Sprites', () => {

  test('find optimal configuration for sprite', async ({ page }) => {
    test.setTimeout(300000);

    const spriteName = process.env.SPRITE || 'wolf';
    const spritePath = path.join(CREATURES_DIR, `${spriteName}.png`);

    if (!fs.existsSync(spritePath)) {
      console.log(`Sprite no encontrado: ${spritePath}`);
      test.skip();
      return;
    }

    console.log(`\n=== Auto-tuning ${spriteName}.png ===`);

    // Ir al servidor de desarrollo para acceder a los assets
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(1000);

    // Crear página de análisis
    await page.setContent(`
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { background: #1a1a1a; color: #fff; font-family: monospace; padding: 20px; }
          #frames { display: flex; flex-wrap: wrap; gap: 5px; }
          .frame { background: #333; padding: 3px; display: inline-block; }
          .frame canvas { border: 1px solid #555; }
          .frame.invalid { border: 2px solid #f44; }
          .frame.valid { border: 2px solid #4f4; }
        </style>
      </head>
      <body>
        <h2>Auto-tune: ${spriteName}</h2>
        <canvas id="mainCanvas"></canvas>
        <div id="frames"></div>
      </body>
      </html>
    `, { waitUntil: 'domcontentloaded' });

    // Cargar imagen desde el servidor de desarrollo
    const imgUrl = `http://localhost:5173/assets/creatures/${spriteName}.png`;

    const imgInfo = await page.evaluate(async (url) => {
      return new Promise<{ width: number; height: number }>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          (window as any).spriteImage = img;
          const canvas = document.getElementById('mainCanvas') as HTMLCanvasElement;
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0);
          resolve({ width: img.width, height: img.height });
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = url;
      });
    }, imgUrl);

    console.log(`Imagen cargada: ${imgInfo.width}x${imgInfo.height}`);

    // Función de análisis en el navegador
    await page.evaluate(() => {
      (window as any).testConfig = (config: any) => {
        const img = (window as any).spriteImage;
        if (!img) return null;

        const { cols, rows, frameWidth, frameHeight, spacingX, spacingY, startX, startY } = config;
        const framesContainer = document.getElementById('frames')!;
        framesContainer.innerHTML = '';

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const mainCtx = canvas.getContext('2d')!;
        mainCtx.drawImage(img, 0, 0);

        const results: any[] = [];
        const directions = ['south', 'north', 'east', 'west'];
        const rowsPerDir = Math.ceil(rows / 4);

        for (let row = 0; row < rows; row++) {
          const dirIndex = Math.floor(row / rowsPerDir);
          const dir = directions[dirIndex] || 'extra';
          const localRow = row % rowsPerDir;

          for (let col = 0; col < cols; col++) {
            const x = startX + col * spacingX;
            const y = startY + row * spacingY;

            if (x + frameWidth > img.width || y + frameHeight > img.height || x < 0 || y < 0) {
              continue;
            }

            const frameName = `${dir}_${localRow * cols + col}`;

            const frameCanvas = document.createElement('canvas');
            frameCanvas.width = frameWidth;
            frameCanvas.height = frameHeight;
            const ctx = frameCanvas.getContext('2d')!;
            ctx.drawImage(img, x, y, frameWidth, frameHeight, 0, 0, frameWidth, frameHeight);

            // Analizar
            const imageData = ctx.getImageData(0, 0, frameWidth, frameHeight);
            const { data } = imageData;
            let nonTransparent = 0;
            const total = frameWidth * frameHeight;

            for (let i = 0; i < total; i++) {
              if (data[i * 4 + 3] > 30) nonTransparent++;
            }

            const fillRatio = nonTransparent / total;

            // Contar regiones (simplificado)
            const hasContent = new Array(total).fill(false);
            for (let i = 0; i < total; i++) {
              hasContent[i] = data[i * 4 + 3] > 30;
            }

            const visited = new Array(total).fill(false);
            let regions = 0;

            for (let py = 0; py < frameHeight; py++) {
              for (let px = 0; px < frameWidth; px++) {
                const idx = py * frameWidth + px;
                if (hasContent[idx] && !visited[idx]) {
                  regions++;
                  // Simple flood fill
                  const stack = [idx];
                  while (stack.length > 0) {
                    const cidx = stack.pop()!;
                    if (cidx < 0 || cidx >= total || visited[cidx] || !hasContent[cidx]) continue;
                    visited[cidx] = true;
                    const cx = cidx % frameWidth;
                    const cy = Math.floor(cidx / frameWidth);
                    if (cx > 0) stack.push(cidx - 1);
                    if (cx < frameWidth - 1) stack.push(cidx + 1);
                    if (cy > 0) stack.push(cidx - frameWidth);
                    if (cy < frameHeight - 1) stack.push(cidx + frameWidth);
                  }
                }
              }
            }

            const isValid = fillRatio > 0.01 && fillRatio < 0.8 && regions >= 1 && regions <= 5;

            const frameDiv = document.createElement('div');
            frameDiv.className = 'frame ' + (isValid ? 'valid' : 'invalid');
            frameDiv.appendChild(frameCanvas);
            framesContainer.appendChild(frameDiv);

            results.push({
              name: frameName,
              x, y,
              w: frameWidth,
              h: frameHeight,
              fillRatio,
              distinctRegions: regions,
              isValid
            });
          }
        }

        return results;
      };
    });

    // Búsqueda de configuración óptima
    const searchSpace = [];

    // Generar configuraciones a probar
    for (const cols of [5, 6, 7, 8]) {
      for (const rows of [8, 10, 12, 14]) {
        for (const fwRatio of [0.08, 0.1, 0.12, 0.15]) {
          for (const fhRatio of [0.05, 0.06, 0.08, 0.1]) {
            searchSpace.push({
              cols,
              rows,
              frameWidth: Math.round(imgInfo.width * fwRatio),
              frameHeight: Math.round(imgInfo.height * fhRatio),
              spacingX: Math.round(imgInfo.width / cols),
              spacingY: Math.round(imgInfo.height / rows),
              startX: Math.round((imgInfo.width / cols - imgInfo.width * fwRatio) / 2),
              startY: Math.round((imgInfo.height / rows - imgInfo.height * fhRatio) / 2)
            });
          }
        }
      }
    }

    console.log(`Probando ${searchSpace.length} configuraciones...`);

    let bestConfig: any = null;
    let bestScore = 0;
    let bestResults: FrameAnalysis[] = [];
    let tested = 0;

    for (const config of searchSpace) {
      const results = await page.evaluate((cfg) => {
        return (window as any).testConfig(cfg);
      }, config);

      tested++;

      if (!results || results.length === 0) continue;

      const validCount = results.filter((r: FrameAnalysis) => r.isValid).length;
      const avgRegions = results.reduce((sum: number, r: FrameAnalysis) => sum + r.distinctRegions, 0) / results.length;
      const score = (validCount / results.length) * 100 - Math.abs(avgRegions - 1) * 10;

      if (score > bestScore && validCount > results.length * 0.3) {
        bestScore = score;
        bestConfig = config;
        bestResults = results;
        console.log(`[${tested}/${searchSpace.length}] Nueva mejor: cols=${config.cols} rows=${config.rows} frame=${config.frameWidth}x${config.frameHeight} - ${validCount}/${results.length} válidos (${score.toFixed(1)})`);
      }

      // Progress cada 50
      if (tested % 50 === 0) {
        console.log(`Progreso: ${tested}/${searchSpace.length}...`);
      }
    }

    if (!bestConfig) {
      console.log('No se encontró configuración válida');
      expect(false).toBe(true);
      return;
    }

    console.log(`\n=== Mejor configuración ===`);
    console.log(JSON.stringify(bestConfig, null, 2));

    // Renderizar resultado final
    await page.evaluate((cfg) => (window as any).testConfig(cfg), bestConfig);

    // Screenshot
    await page.waitForTimeout(500);
    const screenshot = await page.screenshot({ fullPage: true });
    fs.writeFileSync(path.join(TOOLS_DIR, `${spriteName}-tuned.png`), screenshot);
    console.log(`Screenshot: tools/${spriteName}-tuned.png`);

    // Generar atlas
    const atlas = {
      frames: {} as Record<string, { frame: { x: number; y: number; w: number; h: number } }>,
      meta: {
        image: `${spriteName}.png`,
        size: { w: imgInfo.width, h: imgInfo.height },
        scale: 1
      }
    };

    bestResults.forEach(r => {
      atlas.frames[r.name] = {
        frame: { x: r.x, y: r.y, w: r.w, h: r.h }
      };
    });

    const atlasPath = path.join(CREATURES_DIR, `${spriteName}-auto.json`);
    fs.writeFileSync(atlasPath, JSON.stringify(atlas, null, 2));
    console.log(`Atlas guardado: ${atlasPath}`);

    // Generar config para CreatureSprites.ts
    console.log(`\n// Config para CreatureSprites.ts:`);
    console.log(`'${spriteName.charAt(0).toUpperCase() + spriteName.slice(1)}': {`);
    console.log(`  file: '${spriteName}.png',`);
    console.log(`  atlasJson: '${spriteName}-auto.json',`);
    console.log(`  animations: {`);

    const dirs = ['South', 'North', 'East', 'West'];
    dirs.forEach(dir => {
      const frames = Object.keys(atlas.frames)
        .filter(k => k.startsWith(dir.toLowerCase()))
        .slice(0, 6)
        .map(k => `'${k}'`);
      console.log(`    walk${dir}: [${frames.join(', ')}],`);
    });

    console.log(`    idle: 'south_0'`);
    console.log(`  },`);
    console.log(`  scale: 1.0,`);
    console.log(`  nameOffsetY: -35`);
    console.log(`},`);

    const validRatio = bestResults.filter(r => r.isValid).length / bestResults.length;
    expect(validRatio).toBeGreaterThan(0.3);
  });
});
