# Generación de Sprites Uniformes

Este documento explica cómo generar sprite sheets uniformes a partir de los sprites originales del Argentum Online.

## Problema

Los sprites originales del AO no tienen grillas uniformes:
- Los frames tienen diferentes tamaños según la dirección (south/north son más angostos, east/west son más anchos)
- El espaciado entre frames es irregular
- Esto causa problemas al cargarlos en Phaser con atlas JSON

## Solución

Creamos un script que:
1. Analiza el sprite original detectando cada frame automáticamente
2. Extrae los frames de las 4 direcciones (south, north, east, west)
3. Los reorganiza en un grid uniforme con el mismo tamaño de celda
4. Genera una nueva imagen `-uniform.png` y actualiza el atlas JSON

## Uso del Script

### Requisitos

```bash
# Sharp debe estar instalado
pnpm add -wD sharp
```

### Ejecutar

```bash
# Generar todos los sprites configurados
node tools/create-uniform-sprites.cjs all

# Generar solo uno específico
node tools/create-uniform-sprites.cjs bear
node tools/create-uniform-sprites.cjs skeleton
node tools/create-uniform-sprites.cjs zombie
node tools/create-uniform-sprites.cjs goblin
node tools/create-uniform-sprites.cjs spider
node tools/create-uniform-sprites.cjs spider-black
```

### Output

El script genera:
- `public/assets/creatures/{nombre}-uniform.png` - Nueva imagen con grid uniforme
- `public/assets/creatures/{nombre}-auto.json` - Atlas JSON actualizado

## Agregar un Nuevo Sprite

### 1. Colocar la imagen original

Poner el sprite sheet en `public/assets/creatures/{nombre}.png`

### 2. Agregar configuración al script

Editar `tools/create-uniform-sprites.cjs` y agregar una entrada en `SPRITES_CONFIG`:

```javascript
const SPRITES_CONFIG = {
  // ... otros sprites ...

  'nuevo-sprite': {
    input: 'nuevo-sprite.png',           // Archivo de entrada
    output: 'nuevo-sprite-uniform.png',  // Archivo de salida
    atlas: 'nuevo-sprite-auto.json',     // Atlas JSON a generar
    rows: [
      { name: 'south', sourceRow: 0, frames: 6 },  // Fila 0 = sur, 6 frames
      { name: 'north', sourceRow: 1, frames: 6 },  // Fila 1 = norte, 6 frames
      { name: 'east', sourceRow: 2, frames: 6 },   // Fila 2 = este, 6 frames
      { name: 'west', sourceRow: 3, frames: 6 }    // Fila 3 = oeste, 6 frames
    ],
    frameIndex: 0  // Índice inicial de los frames (0 para _0, _1, _2... o 1 para _1, _2, _3...)
  }
};
```

#### Parámetros de configuración

| Parámetro | Descripción |
|-----------|-------------|
| `input` | Nombre del archivo PNG original |
| `output` | Nombre del archivo PNG uniforme a generar |
| `atlas` | Nombre del archivo JSON del atlas |
| `rows` | Array con la configuración de cada fila/dirección |
| `rows[].name` | Nombre de la dirección: 'south', 'north', 'east', 'west' |
| `rows[].sourceRow` | Índice de la fila en la imagen original (0-based) |
| `rows[].frames` | Cantidad de frames de animación a extraer |
| `frameIndex` | Índice inicial para nombrar los frames (0 o 1) |

### 3. Ejecutar el script

```bash
node tools/create-uniform-sprites.cjs nuevo-sprite
```

### 4. Verificar el resultado

Abrir `http://localhost:5173/sprite-test.html` y agregar el nuevo sprite a la configuración de prueba.

### 5. Agregar a CreatureSprites.ts

```typescript
'NuevaCriatura': {
  file: 'nuevo-sprite-uniform.png',
  atlasJson: 'nuevo-sprite-auto.json',
  animations: {
    walkSouth: ['south_0', 'south_1', 'south_2', 'south_3', 'south_4', 'south_5'],
    walkEast: ['east_0', 'east_1', 'east_2', 'east_3', 'east_4', 'east_5'],
    walkNorth: ['north_0', 'north_1', 'north_2', 'north_3', 'north_4', 'north_5'],
    walkWest: ['west_0', 'west_1', 'west_2', 'west_3', 'west_4', 'west_5'],
    idle: 'south_0'
  },
  scale: 1.0,
  nameOffsetY: -30
},
```

## Estructura del Sprite Original

El script asume que el sprite original tiene esta estructura:

```
Fila 0: [frame0] [frame1] [frame2] ... [frameN] [otros frames...]
Fila 1: [frame0] [frame1] [frame2] ... [frameN] [otros frames...]
Fila 2: [frame0] [frame1] [frame2] ... [frameN] [otros frames...]
Fila 3: [frame0] [frame1] [frame2] ... [frameN] [otros frames...]
...más filas opcionales...
```

El script detecta automáticamente:
- Dónde empieza y termina cada fila (busca píxeles no transparentes)
- Dónde empieza y termina cada sprite dentro de la fila
- El tamaño máximo de frame necesario

## Estructura del Sprite Generado

El sprite uniforme generado tiene esta estructura:

```
+--------+--------+--------+--------+--------+--------+
| south_0| south_1| south_2| south_3| south_4| south_5|
+--------+--------+--------+--------+--------+--------+
| north_0| north_1| north_2| north_3| north_4| north_5|
+--------+--------+--------+--------+--------+--------+
| east_0 | east_1 | east_2 | east_3 | east_4 | east_5 |
+--------+--------+--------+--------+--------+--------+
| west_0 | west_1 | west_2 | west_3 | west_4 | west_5 |
+--------+--------+--------+--------+--------+--------+
```

Todas las celdas tienen el mismo tamaño (el máximo necesario + padding).

## Troubleshooting

### El sprite se ve cortado

- Verificar que `sourceRow` apunta a la fila correcta
- Aumentar `frames` si faltan frames de animación

### Los frames están en el orden incorrecto

- Cambiar el orden de `rows` en la configuración
- Verificar qué fila corresponde a cada dirección en el sprite original

### El sprite tiene muchos frames vacíos

- Reducir `frames` al número correcto de frames de walk
- Algunos sprites tienen frames de walk + attack en la misma fila

### El script no detecta los frames

- El sprite puede tener un fondo no transparente
- Verificar que la imagen tiene canal alpha (PNG con transparencia)

## Herramientas Auxiliares

### sprite-test.html

Página de prueba para visualizar todos los sprites animados:
```
http://localhost:5173/sprite-test.html
```

### atlas-generator-v2.html

Herramienta visual para ajustar coordenadas manualmente:
```
http://localhost:5173/atlas-generator-v2.html
```

### sprite-analyzer.html

Herramienta para analizar un sprite y detectar frames:
```
http://localhost:5173/sprite-analyzer.html
```
