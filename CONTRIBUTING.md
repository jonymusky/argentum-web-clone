# Contribuir a Argentum Web Clone

Gracias por tu interés en contribuir a este proyecto. Toda ayuda es bienvenida.

## Cómo Contribuir

### Reportar Bugs

1. Verificá que el bug no haya sido reportado antes en [Issues](https://github.com/jonymusky/argentum-web-clone/issues)
2. Si no existe, creá un nuevo issue con:
   - Descripción clara del problema
   - Pasos para reproducirlo
   - Comportamiento esperado vs actual
   - Screenshots si aplica
   - Tu entorno (navegador, OS, versión de Node)

### Sugerir Features

1. Abrí un issue con el tag `enhancement`
2. Describí la funcionalidad propuesta
3. Explicá por qué sería útil para el proyecto

### Pull Requests

1. Hacé fork del repositorio
2. Creá una rama para tu feature: `git checkout -b feature/mi-feature`
3. Realizá tus cambios siguiendo las convenciones del proyecto
4. Ejecutá los tests: `pnpm test`
5. Si modificaste mapas: `pnpm test:maps`
6. Commiteá tus cambios: `git commit -m "Agregar mi feature"`
7. Pusheá la rama: `git push origin feature/mi-feature`
8. Abrí un Pull Request

## Configuración del Entorno

```bash
# Clonar el repositorio
git clone https://github.com/jonymusky/argentum-web-clone.git
cd argentum-web-clone

# Instalar dependencias
pnpm install

# Iniciar desarrollo
pnpm dev        # Cliente en http://localhost:5173
pnpm server     # Servidor WebSocket en puerto 3000
```

## Convenciones

### Código

- TypeScript para todo el código
- Nombres de variables y funciones en inglés
- Comentarios pueden ser en español
- Seguir el estilo existente del proyecto

### Commits

- Mensajes en español (proyecto argentino)
- Formato: `tipo: descripción breve`
- Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Ejemplos:
```
feat: agregar sistema de comercio entre jugadores
fix: corregir spawn de jugadores en zona de agua
docs: actualizar README con nuevas instrucciones
```

### Estructura de Archivos

- Componentes de UI en `src/ui/components/`
- Configuración en `src/config/`
- Escenas en `src/scenes/`
- Lógica del servidor en `server/src/`

## Tests

Antes de enviar un PR, asegurate de que:

```bash
pnpm test           # Tests unitarios pasan
pnpm test:maps      # Validación de mapas pasa
pnpm build          # Build sin errores de TypeScript
```

## Recursos

- [Documentación de Phaser 3](https://phaser.io/docs)
- [Assets originales de Argentum](https://github.com/ao-org/Recursos)
- [CLAUDE.md](./CLAUDE.md) - Documentación técnica detallada

## Código de Conducta

Este proyecto adhiere al [Contributor Covenant](./CODE_OF_CONDUCT.md). Al participar, se espera que respetes este código.

## Preguntas

Si tenés dudas, abrí un issue con el tag `question` o contactá a los maintainers.

---

Gracias por contribuir.
