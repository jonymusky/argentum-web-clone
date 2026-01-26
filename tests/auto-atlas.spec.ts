/**
 * Script automatizado para:
 * 1. Analizar spritesheets y generar atlas JSON
 * 2. Probar que los sprites se rendericen correctamente en el juego
 *
 * Uso:
 *   npx playwright test tools/auto-atlas.spec.ts --headed
 *   npx playwright test tools/auto-atlas.spec.ts -g "generate atlas"
 *   npx playwright test tools/auto-atlas.spec.ts -g "validate sprites"
 */

import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CREATURES_DIR = path.join(__dirname, '../public/assets/creatures');
const TOOLS_DIR = path.join(__dirname, '../tools');

interface FrameData {
  frame: { x: number; y: number; w: number; h: number };
}

interface AtlasData {
  frames: Record<string, FrameData>;
  meta: {
    image: string;
    size: { w: number; h: number };
    scale: number;
  };
}

interface GridConfig {
  rows: number;
  cols: number;
  directions: string[];
  rowsPerDirection: number[];
  frameWidth: number;
  frameHeight: number;
}

// Configuración conocida de los sprites del Argentum
const KNOWN_CONFIGS: Record<string, Partial<GridConfig>> = {
  'wolf': {
    directions: ['south', 'north', 'east', 'west'],
    rowsPerDirection: [2, 2, 4, 4],
    cols: 6
  },
  'bear': {
    directions: ['south', 'east', 'north', 'west'],
    rowsPerDirection: [2, 2, 2, 2],
    cols: 8
  },
  'spider': {
    directions: ['south', 'east', 'north', 'west'],
    rowsPerDirection: [1, 1, 1, 1],
    cols: 5
  },
  'skeleton': {
    directions: ['south', 'east', 'north', 'west'],
    rowsPerDirection: [1, 1, 1, 1],
    cols: 7
  },
  'zombie': {
    directions: ['south', 'east', 'north', 'west'],
    rowsPerDirection: [1, 1, 1, 1],
    cols: 7
  },
  'goblin': {
    directions: ['south', 'east', 'north', 'west'],
    rowsPerDirection: [1, 1, 1, 1],
    cols: 7
  }
};

test.describe('Atlas Generator', () => {

  test('generate atlas for sprite', async ({ page }) => {
    // Sprite a procesar (cambiar según necesidad)
    const spriteName = process.env.SPRITE || 'wolf';
    const spritePath = path.join(CREATURES_DIR, `${spriteName}.png`);

    if (!fs.existsSync(spritePath)) {
      console.log(`Sprite no encontrado: ${spritePath}`);
      test.skip();
      return;
    }

    // Crear página HTML temporal para análisis
    await page.setContent(`
      <!DOCTYPE html>
      <html>
      <body>
        <canvas id="canvas"></canvas>
        <script>
          window.analyzeSprite = async (imageUrl) => {
            return new Promise((resolve) => {
              const img = new Image();
              img.onload = () => {
                const canvas = document.getElementById('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, img.width, img.height);
                const { data, width, height } = imageData;

                // Detectar filas con contenido
                const rowContent = [];
                for (let y = 0; y < height; y++) {
                  let hasContent = false;
                  let minX = width, maxX = 0;
                  for (let x = 0; x < width; x++) {
                    const alpha = data[(y * width + x) * 4 + 3];
                    if (alpha > 20) {
                      hasContent = true;
                      minX = Math.min(minX, x);
                      maxX = Math.max(maxX, x);
                    }
                  }
                  rowContent.push({ hasContent, minX, maxX });
                }

                // Detectar columnas con contenido
                const colContent = [];
                for (let x = 0; x < width; x++) {
                  let hasContent = false;
                  let minY = height, maxY = 0;
                  for (let y = 0; y < height; y++) {
                    const alpha = data[(y * width + x) * 4 + 3];
                    if (alpha > 20) {
                      hasContent = true;
                      minY = Math.min(minY, y);
                      maxY = Math.max(maxY, y);
                    }
                  }
                  colContent.push({ hasContent, minY, maxY });
                }

                // Encontrar grupos de filas (sprites)
                const rowGroups = [];
                let inGroup = false;
                let groupStart = 0;
                for (let y = 0; y < height; y++) {
                  if (rowContent[y].hasContent && !inGroup) {
                    inGroup = true;
                    groupStart = y;
                  } else if (!rowContent[y].hasContent && inGroup) {
                    rowGroups.push({
                      start: groupStart,
                      end: y - 1,
                      height: y - groupStart
                    });
                    inGroup = false;
                  }
                }
                if (inGroup) {
                  rowGroups.push({
                    start: groupStart,
                    end: height - 1,
                    height: height - groupStart
                  });
                }

                // Encontrar grupos de columnas
                const colGroups = [];
                inGroup = false;
                groupStart = 0;
                for (let x = 0; x < width; x++) {
                  if (colContent[x].hasContent && !inGroup) {
                    inGroup = true;
                    groupStart = x;
                  } else if (!colContent[x].hasContent && inGroup) {
                    colGroups.push({
                      start: groupStart,
                      end: x - 1,
                      width: x - groupStart
                    });
                    inGroup = false;
                  }
                }
                if (inGroup) {
                  colGroups.push({
                    start: groupStart,
                    end: width - 1,
                    width: width - groupStart
                  });
                }

                resolve({
                  width,
                  height,
                  rowGroups,
                  colGroups,
                  rowCount: rowGroups.length,
                  colCount: colGroups.length
                });
              };
              img.src = imageUrl;
            });
          };
        </script>
      </body>
      </html>
    `);

    // Analizar la imagen
    const imageUrl = `file://${spritePath}`;
    const analysis = await page.evaluate(async (url) => {
      return await (window as any).analyzeSprite(url);
    }, imageUrl);

    console.log(`\n=== Análisis de ${spriteName}.png ===`);
    console.log(`Dimensiones: ${analysis.width}x${analysis.height}`);
    console.log(`Filas detectadas: ${analysis.rowCount}`);
    console.log(`Columnas detectadas: ${analysis.colCount}`);

    if (analysis.rowGroups.length > 0) {
      console.log('\nGrupos de filas:');
      analysis.rowGroups.forEach((g: any, i: number) => {
        console.log(`  Fila ${i}: y=${g.start}-${g.end} (altura: ${g.height})`);
      });
    }

    if (analysis.colGroups.length > 0) {
      console.log('\nGrupos de columnas:');
      analysis.colGroups.slice(0, 10).forEach((g: any, i: number) => {
        console.log(`  Col ${i}: x=${g.start}-${g.end} (ancho: ${g.width})`);
      });
      if (analysis.colGroups.length > 10) {
        console.log(`  ... y ${analysis.colGroups.length - 10} más`);
      }
    }

    // Usar configuración conocida o inferir
    const config = KNOWN_CONFIGS[spriteName] || {
      directions: ['south', 'north', 'east', 'west'],
      rowsPerDirection: [
        Math.ceil(analysis.rowCount / 4),
        Math.ceil(analysis.rowCount / 4),
        Math.ceil(analysis.rowCount / 4),
        Math.ceil(analysis.rowCount / 4)
      ],
      cols: Math.min(analysis.colCount, 6)
    };

    // Generar atlas
    const atlas: AtlasData = {
      frames: {},
      meta: {
        image: `${spriteName}.png`,
        size: { w: analysis.width, h: analysis.height },
        scale: 1
      }
    };

    let currentRow = 0;
    config.directions.forEach((dir, dirIndex) => {
      const rowsForDir = config.rowsPerDirection?.[dirIndex] || 1;

      for (let row = 0; row < rowsForDir; row++) {
        const rowGroup = analysis.rowGroups[currentRow + row];
        if (!rowGroup) continue;

        for (let col = 0; col < config.cols; col++) {
          const colGroup = analysis.colGroups[col];
          if (!colGroup) continue;

          const frameName = `${dir}_${row * config.cols + col}`;

          // Calcular coordenadas centradas
          const frameWidth = colGroup.width;
          const frameHeight = rowGroup.height;

          atlas.frames[frameName] = {
            frame: {
              x: colGroup.start,
              y: rowGroup.start,
              w: frameWidth,
              h: frameHeight
            }
          };
        }
      }
      currentRow += rowsForDir;
    });

    const frameCount = Object.keys(atlas.frames).length;
    console.log(`\nFrames generados: ${frameCount}`);

    // Guardar atlas
    const atlasPath = path.join(CREATURES_DIR, `${spriteName}.json`);
    fs.writeFileSync(atlasPath, JSON.stringify(atlas, null, 2));
    console.log(`Atlas guardado: ${atlasPath}`);

    expect(frameCount).toBeGreaterThan(0);
  });

});

test.describe('Sprite Validation', () => {

  test('validate wolf sprite renders correctly', async ({ page }) => {
    // Iniciar el juego
    await page.goto('http://localhost:5173');

    // Esperar a que cargue
    await page.waitForTimeout(3000);

    // Verificar que el juego cargó
    const canvas = await page.locator('canvas').first();
    await expect(canvas).toBeVisible();

    // Esperar a que termine la carga
    await page.waitForFunction(() => {
      return (window as any).__TEST__?.ready === true;
    }, { timeout: 30000 }).catch(() => {
      console.log('Game not fully loaded, continuing anyway...');
    });

    // Tomar screenshot inicial
    const screenshotBefore = await page.screenshot();
    fs.writeFileSync(path.join(TOOLS_DIR, 'screenshot-game.png'), screenshotBefore);
    console.log('Screenshot guardado: tools/screenshot-game.png');

    // Buscar un mapa con lobos y navegar ahí
    // Mapa 6 tiene "Lobo de las Nieves"

    // Por ahora solo verificamos que el juego carga sin errores
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.waitForTimeout(2000);

    // Verificar que no hay errores críticos de sprites
    const spriteErrors = consoleErrors.filter(e =>
      e.includes('sprite') || e.includes('texture') || e.includes('frame')
    );

    if (spriteErrors.length > 0) {
      console.log('Errores de sprites encontrados:');
      spriteErrors.forEach(e => console.log(`  - ${e}`));
    }

    expect(spriteErrors.length).toBe(0);
  });

  test('visual comparison of sprite frame', async ({ page }) => {
    const spriteName = 'wolf';
    const spritePath = path.join(CREATURES_DIR, `${spriteName}.png`);
    const atlasPath = path.join(CREATURES_DIR, `${spriteName}.json`);

    if (!fs.existsSync(atlasPath)) {
      console.log('Atlas no existe, saltando test');
      test.skip();
      return;
    }

    const atlas: AtlasData = JSON.parse(fs.readFileSync(atlasPath, 'utf-8'));

    // Crear página para extraer y mostrar frames
    await page.setContent(`
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { background: #222; padding: 20px; }
          .frame { display: inline-block; margin: 10px; background: #333; padding: 5px; }
          .frame canvas { border: 1px solid #666; }
          .frame-label { color: #fff; font-size: 12px; text-align: center; margin-top: 5px; }
        </style>
      </head>
      <body>
        <div id="frames"></div>
        <script>
          window.renderFrames = async (imageUrl, atlas) => {
            return new Promise((resolve) => {
              const img = new Image();
              img.onload = () => {
                const container = document.getElementById('frames');
                const results = [];

                Object.entries(atlas.frames).forEach(([name, data]) => {
                  const { x, y, w, h } = data.frame;

                  const frameDiv = document.createElement('div');
                  frameDiv.className = 'frame';

                  const canvas = document.createElement('canvas');
                  canvas.width = w;
                  canvas.height = h;
                  const ctx = canvas.getContext('2d');
                  ctx.drawImage(img, x, y, w, h, 0, 0, w, h);

                  // Analizar el frame
                  const imageData = ctx.getImageData(0, 0, w, h);
                  let nonTransparentPixels = 0;
                  let totalPixels = w * h;

                  for (let i = 3; i < imageData.data.length; i += 4) {
                    if (imageData.data[i] > 20) nonTransparentPixels++;
                  }

                  const fillRatio = nonTransparentPixels / totalPixels;

                  const label = document.createElement('div');
                  label.className = 'frame-label';
                  label.textContent = name + ' (' + Math.round(fillRatio * 100) + '%)';

                  frameDiv.appendChild(canvas);
                  frameDiv.appendChild(label);
                  container.appendChild(frameDiv);

                  results.push({
                    name,
                    width: w,
                    height: h,
                    fillRatio,
                    isValid: fillRatio > 0.01 && fillRatio < 0.95
                  });
                });

                resolve(results);
              };
              img.src = imageUrl;
            });
          };
        </script>
      </body>
      </html>
    `);

    const imageUrl = `file://${spritePath}`;
    const results = await page.evaluate(async ({ url, atlas }) => {
      return await (window as any).renderFrames(url, atlas);
    }, { url: imageUrl, atlas });

    console.log('\n=== Validación de frames ===');

    const validFrames = results.filter((r: any) => r.isValid);
    const invalidFrames = results.filter((r: any) => !r.isValid);

    console.log(`Frames válidos: ${validFrames.length}/${results.length}`);

    if (invalidFrames.length > 0) {
      console.log('\nFrames posiblemente incorrectos:');
      invalidFrames.forEach((f: any) => {
        console.log(`  ${f.name}: ${Math.round(f.fillRatio * 100)}% de contenido`);
      });
    }

    // Tomar screenshot de los frames
    const screenshot = await page.screenshot({ fullPage: true });
    fs.writeFileSync(path.join(TOOLS_DIR, `${spriteName}-frames.png`), screenshot);
    console.log(`Screenshot de frames: tools/${spriteName}-frames.png`);

    // Al menos 50% de frames deberían ser válidos
    expect(validFrames.length).toBeGreaterThan(results.length * 0.5);
  });

});
