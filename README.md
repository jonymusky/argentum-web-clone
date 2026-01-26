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
- **Sistema de autenticación** - Login/registro con email y password
- **Persistencia de personajes** - Guardado automático en Supabase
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

- [ ] Comercio entre jugadores
- [ ] Gremios/Clanes
- [ ] Sistema de quests
- [ ] Assets originales del Argentum

### Recientemente Agregado

- ✅ **Sistema de clases** - 8 clases jugables (Guerrero, Mago, Paladín, Clérigo, Asesino, Bardo, Druida, Arquero)
- ✅ **Sistema de hechizos** - Grid de hechizos, casting, efectos visuales
- ✅ **Creación de personajes** - Selección de raza, clase y tirada de dados para stats
- ✅ **Sistema de combate** - Ataques, enemigos, daño, muerte y respawn

## Quick Start

### Modo Guest (sin base de datos)

```bash
# Clonar e instalar
git clone https://github.com/jonymusky/argentum-web-clone.git
cd argentum-web-clone
pnpm install

# Iniciar cliente y servidor
pnpm dev
```

Abrí http://localhost:5173 en tu navegador.

### Modo Completo (con persistencia)

Requiere Docker para Supabase local.

```bash
# Instalar dependencias
pnpm install

# Iniciar Supabase local (requiere Docker)
pnpm db:start

# Configurar variables de entorno
./scripts/setup-env.sh

# Iniciar todo (cliente + servidor + Supabase)
pnpm dev:all
```

Servicios disponibles:
- **Juego**: http://localhost:5173
- **Supabase Studio**: http://127.0.0.1:54323
- **Inbucket (emails)**: http://127.0.0.1:54324

## Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Inicia cliente y servidor |
| `pnpm dev:client` | Solo el cliente |
| `pnpm dev:all` | Cliente + servidor + Supabase |
| `pnpm server` | Solo el servidor |
| `pnpm build` | Build de producción |
| `pnpm test` | Ejecuta tests |
| `pnpm test:maps` | Valida definiciones de mapas |
| `pnpm db:start` | Inicia Supabase local |
| `pnpm db:stop` | Detiene Supabase local |
| `pnpm db:reset` | Resetea la base de datos |

## Tech Stack

| Tecnología | Uso |
|------------|-----|
| [Phaser 3](https://phaser.io/) | Motor de juegos 2D |
| [TypeScript](https://www.typescriptlang.org/) | Tipado estático |
| [Vite](https://vitejs.dev/) | Bundler y dev server |
| [Socket.IO](https://socket.io/) | WebSocket para multiplayer |
| [Supabase](https://supabase.com/) | Auth y base de datos |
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
│   └── src/
│       ├── services/    # AuthService, CharacterService
│       ├── config/      # Configuración de Supabase
│       └── types/       # Tipos de TypeScript
├── supabase/
│   └── migrations/      # Migraciones de base de datos
├── public/
│   └── assets/          # Assets del juego
├── tests/               # Tests unitarios y E2E
└── docs/                # Documentación adicional
```

## Arquitectura

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Cliente   │────▶│  WebSocket  │────▶│   Supabase  │
│   (Phaser)  │     │   Server    │     │  (Auth+DB)  │
└─────────────┘     └─────────────┘     └─────────────┘
      │                   │
      │    Socket.IO      │   Persistencia cada 30s
      │   (tiempo real)   │   + al desconectarse
      └───────────────────┘
```

- **Socket.IO**: Movimiento, combate, chat (baja latencia)
- **Supabase**: Auth, personajes, inventario (persistencia)

## Desarrollo

### Agregar un Nuevo Mapa

1. Definir el mapa en `src/config/MapDefinitions.ts`
2. Configurar salidas bidireccionales
3. Ejecutar `pnpm test:maps` para validar

### Convenciones

- Código en inglés, comentarios en español
- Commits en español
- Ver [CLAUDE.md](./CLAUDE.md) para documentación técnica detallada

## Deploy

### Frontend (Vercel)

```bash
pnpm build
# Deploy dist/ a Vercel
```

### Backend (Railway)

1. Conectar repositorio a Railway
2. Configurar variables de entorno:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_KEY`
3. Deploy automático con cada push

### Base de datos (Supabase Cloud)

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ejecutar migraciones: `supabase db push`
3. Copiar las keys al servidor

## Contribuir

Las contribuciones son bienvenidas. Por favor leé [CONTRIBUTING.md](./CONTRIBUTING.md) antes de enviar un PR.

## Recursos

- [Argentum Online Original](https://www.argentumonline.org/)
- [Assets Originales](https://github.com/ao-org/Recursos)
- [Documentación de Phaser 3](https://phaser.io/docs)
- [Documentación de Supabase](https://supabase.com/docs)

## Licencia

Este proyecto está bajo la licencia MIT. Ver [LICENSE](./LICENSE) para más detalles.

---

Hecho con :mate: en Argentina
