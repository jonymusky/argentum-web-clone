#!/usr/bin/env node
/**
 * Auto-genera atlas JSON para spritesheets del Argentum Online
 * Detecta automáticamente los frames analizando la imagen
 *
 * Uso: node tools/generate-atlas.js <sprite.png> [opciones]
 *
 * Opciones:
 *   --rows=N        Número de filas (auto-detecta si no se especifica)
 *   --cols=N        Número de columnas por fila
 *   --directions=4  Direcciones: 4 (NSEW) o 8
 *   --output=file   Archivo de salida (default: mismo nombre .json)
 *   --preview       Genera preview HTML para verificar
 */

const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

// Parsear argumentos
const args = process.argv.slice(2);
const inputFile = args.find(a => !a.startsWith('--'));
const options = {
  rows: parseInt(args.find(a => a.startsWith('--rows='))?.split('=')[1]) || 0,
  cols: parseInt(args.find(a => a.startsWith('--cols='))?.split('=')[1]) || 6,
  directions: parseInt(args.find(a => a.startsWith('--directions='))?.split('=')[1]) || 4,
  output: args.find(a => a.startsWith('--output='))?.split('=')[1],
  preview: args.includes('--preview'),
  margin: parseInt(args.find(a => a.startsWith('--margin='))?.split('=')[1]) || 0,
};

if (!inputFile) {
  console.log(`
Uso: node tools/generate-atlas.js <sprite.png> [opciones]

Opciones:
  --rows=N        Número de filas (auto-detecta si no se especifica)
  --cols=N        Número de columnas por fila (default: 6)
  --directions=4  Direcciones: 4 (NSEW) o 8 (default: 4)
  --output=file   Archivo de salida (default: mismo nombre .json)
  --preview       Genera preview HTML para verificar
  --margin=N      Margen desde los bordes (default: 0)

Ejemplo:
  node tools/generate-atlas.js public/assets/creatures/wolf.png --cols=6 --preview
`);
  process.exit(1);
}

async function analyzeImage(imagePath) {
  const img = await loadImage(imagePath);
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, img.width, img.height);
  const { data, width, height } = imageData;

  console.log(`Imagen: ${width}x${height}`);

  // Encontrar filas con contenido (no transparentes)
  const rowHasContent = [];
  for (let y = 0; y < height; y++) {
    let hasContent = false;
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 10) {
        hasContent = true;
        break;
      }
    }
    rowHasContent.push(hasContent);
  }

  // Encontrar columnas con contenido
  const colHasContent = [];
  for (let x = 0; x < width; x++) {
    let hasContent = false;
    for (let y = 0; y < height; y++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 10) {
        hasContent = true;
        break;
      }
    }
    colHasContent.push(hasContent);
  }

  // Detectar grupos de filas (sprites)
  const rowGroups = findGroups(rowHasContent);
  const colGroups = findGroups(colHasContent);

  console.log(`Grupos de filas detectados: ${rowGroups.length}`);
  console.log(`Grupos de columnas detectados: ${colGroups.length}`);

  return {
    width,
    height,
    rowGroups,
    colGroups,
    canvas,
    ctx,
    imageData
  };
}

function findGroups(hasContent) {
  const groups = [];
  let inGroup = false;
  let groupStart = 0;

  for (let i = 0; i < hasContent.length; i++) {
    if (hasContent[i] && !inGroup) {
      inGroup = true;
      groupStart = i;
    } else if (!hasContent[i] && inGroup) {
      groups.push({ start: groupStart, end: i - 1, size: i - groupStart });
      inGroup = false;
    }
  }

  if (inGroup) {
    groups.push({ start: groupStart, end: hasContent.length - 1, size: hasContent.length - groupStart });
  }

  return groups;
}

function detectSpriteGrid(analysis, options) {
  const { rowGroups, colGroups, width, height } = analysis;

  // Si hay grupos claros, usarlos
  if (rowGroups.length >= 4 && colGroups.length >= 3) {
    // Calcular tamaño promedio de sprite
    const avgRowHeight = rowGroups.reduce((sum, g) => sum + g.size, 0) / rowGroups.length;
    const avgColWidth = colGroups.reduce((sum, g) => sum + g.size, 0) / colGroups.length;

    // Calcular spacing
    let rowSpacing = 0;
    if (rowGroups.length > 1) {
      rowSpacing = (rowGroups[1].start - rowGroups[0].start);
    }

    let colSpacing = 0;
    if (colGroups.length > 1) {
      colSpacing = (colGroups[1].start - colGroups[0].start);
    }

    return {
      detected: true,
      rows: options.rows || rowGroups.length,
      cols: options.cols || Math.min(colGroups.length, 6),
      frameWidth: Math.round(avgColWidth),
      frameHeight: Math.round(avgRowHeight),
      startX: colGroups[0].start,
      startY: rowGroups[0].start,
      spacingX: colSpacing,
      spacingY: rowSpacing,
      rowGroups,
      colGroups
    };
  }

  // Fallback: dividir uniformemente
  const cols = options.cols || 6;
  const rows = options.rows || 12;

  return {
    detected: false,
    rows,
    cols,
    frameWidth: Math.floor(width / cols),
    frameHeight: Math.floor(height / rows),
    startX: 0,
    startY: 0,
    spacingX: Math.floor(width / cols),
    spacingY: Math.floor(height / rows)
  };
}

function generateAtlas(imagePath, grid, options) {
  const baseName = path.basename(imagePath, '.png');
  const dirNames = ['south', 'north', 'east', 'west'];

  const atlas = {
    frames: {},
    meta: {
      image: path.basename(imagePath),
      size: { w: grid.width || 1024, h: grid.height || 1024 },
      scale: 1
    }
  };

  // Determinar cuántas filas por dirección
  const rowsPerDirection = Math.floor(grid.rows / options.directions);

  let frameIndex = 0;

  for (let dir = 0; dir < options.directions && dir < dirNames.length; dir++) {
    const dirName = dirNames[dir];

    for (let row = 0; row < rowsPerDirection; row++) {
      const actualRow = dir * rowsPerDirection + row;

      for (let col = 0; col < grid.cols; col++) {
        let x, y;

        if (grid.detected && grid.rowGroups && grid.colGroups) {
          // Usar grupos detectados
          const rowGroup = grid.rowGroups[actualRow];
          const colGroup = grid.colGroups[col];

          if (!rowGroup || !colGroup) continue;

          // Centro del sprite
          const centerX = colGroup.start + colGroup.size / 2;
          const centerY = rowGroup.start + rowGroup.size / 2;

          x = Math.round(centerX - grid.frameWidth / 2);
          y = Math.round(centerY - grid.frameHeight / 2);
        } else {
          // Usar grid uniforme
          x = grid.startX + col * grid.spacingX;
          y = grid.startY + actualRow * grid.spacingY;
        }

        // Asegurar que no sea negativo
        x = Math.max(0, x);
        y = Math.max(0, y);

        const frameName = `${dirName}_${row * grid.cols + col}`;

        atlas.frames[frameName] = {
          frame: {
            x,
            y,
            w: grid.frameWidth,
            h: grid.frameHeight
          }
        };

        frameIndex++;
      }
    }
  }

  return atlas;
}

function generatePreviewHTML(imagePath, atlas) {
  const baseName = path.basename(imagePath, '.png');

  return `<!DOCTYPE html>
<html>
<head>
  <title>Atlas Preview - ${baseName}</title>
  <style>
    body { background: #1a1a1a; color: #fff; font-family: monospace; padding: 20px; }
    .container { display: flex; gap: 20px; flex-wrap: wrap; }
    .frame {
      border: 1px solid #444;
      margin: 5px;
      display: inline-block;
      background: #333;
    }
    .frame canvas { display: block; }
    .frame-label { font-size: 10px; text-align: center; padding: 2px; }
    h3 { color: #4f4; }
    #main { position: relative; }
    #main canvas { border: 1px solid #666; }
    .overlay { position: absolute; top: 0; left: 0; pointer-events: none; }
  </style>
</head>
<body>
  <h2>Atlas Preview: ${baseName}</h2>

  <h3>Imagen con frames marcados</h3>
  <div id="main"></div>

  <h3>Frames individuales</h3>
  <div class="container" id="frames"></div>

  <script>
    const atlas = ${JSON.stringify(atlas, null, 2)};
    const img = new Image();
    img.src = '../public/assets/creatures/${path.basename(imagePath)}';

    img.onload = () => {
      // Dibujar imagen principal con overlay
      const mainDiv = document.getElementById('main');
      const mainCanvas = document.createElement('canvas');
      mainCanvas.width = img.width;
      mainCanvas.height = img.height;
      const mainCtx = mainCanvas.getContext('2d');
      mainCtx.drawImage(img, 0, 0);

      // Dibujar frames
      mainCtx.strokeStyle = 'rgba(255, 255, 0, 0.7)';
      mainCtx.lineWidth = 1;
      mainCtx.font = '10px monospace';
      mainCtx.fillStyle = '#ff0';

      Object.entries(atlas.frames).forEach(([name, data]) => {
        const { x, y, w, h } = data.frame;
        mainCtx.strokeRect(x, y, w, h);
        mainCtx.fillText(name, x + 2, y + 10);
      });

      mainDiv.appendChild(mainCanvas);

      // Extraer frames individuales
      const framesDiv = document.getElementById('frames');
      Object.entries(atlas.frames).forEach(([name, data]) => {
        const { x, y, w, h } = data.frame;

        const frameDiv = document.createElement('div');
        frameDiv.className = 'frame';

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, x, y, w, h, 0, 0, w, h);

        const label = document.createElement('div');
        label.className = 'frame-label';
        label.textContent = name;

        frameDiv.appendChild(canvas);
        frameDiv.appendChild(label);
        framesDiv.appendChild(frameDiv);
      });
    };
  </script>
</body>
</html>`;
}

async function main() {
  const imagePath = path.resolve(inputFile);

  if (!fs.existsSync(imagePath)) {
    console.error(`Error: No se encontró el archivo ${imagePath}`);
    process.exit(1);
  }

  console.log(`Analizando: ${imagePath}`);

  const analysis = await analyzeImage(imagePath);
  const grid = detectSpriteGrid(analysis, options);

  console.log('\nGrid detectado:');
  console.log(`  Filas: ${grid.rows}`);
  console.log(`  Columnas: ${grid.cols}`);
  console.log(`  Frame size: ${grid.frameWidth}x${grid.frameHeight}`);
  console.log(`  Spacing: ${grid.spacingX}x${grid.spacingY}`);
  console.log(`  Start: (${grid.startX}, ${grid.startY})`);
  console.log(`  Auto-detectado: ${grid.detected ? 'Sí' : 'No (usando valores por defecto)'}`);

  grid.width = analysis.width;
  grid.height = analysis.height;

  const atlas = generateAtlas(imagePath, grid, options);

  const frameCount = Object.keys(atlas.frames).length;
  console.log(`\nFrames generados: ${frameCount}`);

  // Guardar JSON
  const outputPath = options.output || imagePath.replace('.png', '.json');
  fs.writeFileSync(outputPath, JSON.stringify(atlas, null, 2));
  console.log(`Atlas guardado: ${outputPath}`);

  // Generar preview si se solicita
  if (options.preview) {
    const previewPath = imagePath.replace('.png', '-preview.html');
    fs.writeFileSync(previewPath, generatePreviewHTML(imagePath, atlas));
    console.log(`Preview guardado: ${previewPath}`);
  }

  // Generar config para CreatureSprites.ts
  console.log('\n// Config para CreatureSprites.ts:');
  const baseName = path.basename(imagePath, '.png');
  const dirNames = ['South', 'North', 'East', 'West'];

  console.log(`'NombreCriatura': {`);
  console.log(`  file: '${baseName}.png',`);
  console.log(`  atlasJson: '${baseName}.json',`);
  console.log(`  animations: {`);

  dirNames.forEach(dir => {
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
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
