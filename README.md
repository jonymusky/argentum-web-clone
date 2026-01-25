# Argentum Online Web Clone

Un clon web del clásico MMORPG argentino **Argentum Online**, construido con tecnologías web modernas.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)
![Phaser](https://img.shields.io/badge/Phaser-3.x-orange.svg)

## Screenshots

<p align="center">
  <img src="docs/screenshots/login.png" alt="Login Screen" width="400">
  <img src="docs/screenshots/gameplay.png" alt="Gameplay" width="400">
</p>

## Features

### Implementado

- **Mundo de juego** - Mapa con tiles, decoraciones y zonas transitables
- **Personaje jugador** - Movimiento con WASD/flechas, animaciones
- **Multiplayer en tiempo real** - WebSocket con Socket.IO
- **NPCs** - Personajes no jugadores con nombres
- **Sistema de chat** - Mensajes con colores y tipos
- **UI completa estilo Argentum**:
  - Barras de estado (HP, Mana, Energía, Hambre, Sed)
  - Inventario con grid de 20 slots
  - Minimapa funcional
  - Panel lateral con botones de acción
  - Coordenadas del mapa
- **Audio procedural** - Música y efectos generados dinámicamente
- **Múltiples mapas** - Sistema de transiciones entre zonas
- **Decoraciones animadas** - Fuentes, árboles, edificios

### Próximamente

- [ ] Sistema de combate
- [ ] Sistema de hechizos
- [ ] Clases de personaje
- [ ] Comercio entre jugadores
- [ ] Assets originales del Argentum

## Quick Start

### Requisitos

- Node.js 18+
- pnpm (`npm install -g pnpm`)

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/jonymusky/argentum-web-clone.git
cd argentum-web-clone

# Instalar dependencias
pnpm install

# Iniciar el cliente (puerto 5173)
pnpm dev

# En otra terminal, iniciar el servidor (puerto 3000)
pnpm server
```

Abrí http://localhost:5173 en tu navegador.

## Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Inicia el cliente en modo desarrollo |
| `pnpm server` | Inicia el servidor WebSocket |
| `pnpm build` | Build de producción del cliente |
| `pnpm test` | Ejecuta tests en modo watch |
| `pnpm test:maps` | Valida definiciones de mapas |

## Tech Stack

| Tecnología | Uso |
|------------|-----|
| [Phaser 3](https://phaser.io/) | Motor de juegos 2D |
| [TypeScript](https://www.typescriptlang.org/) | Tipado estático |
| [Vite](https://vitejs.dev/) | Bundler y dev server |
| [Socket.IO](https://socket.io/) | WebSocket para multiplayer |
| [Vitest](https://vitest.dev/) | Testing |
| [Playwright](https://playwright.dev/) | Tests E2E |

## Estructura del Proyecto

```
argentum-web-clone/
├── src/
│   ├── config/          # Configuración del juego y mapas
│   ├── scenes/          # Escenas de Phaser (Boot, Game, UI)
│   ├── ui/components/   # Componentes de UI reutilizables
│   ├── audio/           # Sistema de audio procedural
│   ├── network/         # Cliente WebSocket
│   └── main.ts          # Entry point
├── server/
│   └── src/             # Servidor WebSocket
├── public/
│   └── assets/          # Assets del juego
├── tests/               # Tests unitarios y E2E
└── docs/                # Documentación adicional
```

## Desarrollo

### Agregar un Nuevo Mapa

1. Definir el mapa en `src/config/MapDefinitions.ts`
2. Configurar salidas bidireccionales
3. Ejecutar `pnpm test:maps` para validar

### Convenciones

- Código en inglés, comentarios en español
- Commits en español
- Ver [CLAUDE.md](./CLAUDE.md) para documentación técnica detallada

## Contribuir

Las contribuciones son bienvenidas. Por favor leé [CONTRIBUTING.md](./CONTRIBUTING.md) antes de enviar un PR.

## Recursos

- [Argentum Online Original](https://www.argentumonline.org/)
- [Assets Originales](https://github.com/ao-org/Recursos)
- [Documentación de Phaser 3](https://phaser.io/docs)

## Licencia

Este proyecto está bajo la licencia MIT. Ver [LICENSE](./LICENSE) para más detalles.

---

Hecho con :mate: en Argentina
