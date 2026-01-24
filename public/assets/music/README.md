# Música del Argentum Online

Coloca aquí los archivos de música en formato MP3 u OGG.

## Estructura de archivos

```
music/
├── 1.mp3   # Cueva Misteriosa
├── 2.mp3   # Creación de Personajes
├── 3.mp3   # Bosque
├── 4.mp3   # Ullathorpe (ciudad principal)
├── 5.mp3   # Nix
├── 6.mp3   # Intro
├── 7.mp3   # Newbie Dungeon
├── 8.mp3   # Isla Pirata
├── 9.mp3   # Catacumbas
├── 10.mp3  # Desierto
├── 11.mp3  # Barrios Bajos
├── 12.mp3  # Banderbill Norte
├── 13.mp3  # Banderbill Central
├── 14.mp3  # Prisión
├── 15.mp3  # Dungeon Marabel
├── 16.mp3  # Lindos
├── 17.mp3  # Mar
├── 18.mp3  # Dungeon Veril
├── 19.mp3  # Nueva Esperanza
├── 20.mp3  # Arghal
```

## Convertir MIDIs originales

1. Descarga los MIDIs de: https://github.com/ao-org/Recursos/tree/master/Midi

2. Descarga un soundfont (.sf2):
   - GeneralUser GS: https://schristiancollins.com/generaluser.php
   - O busca "General MIDI soundfont" en Google

3. Instala las herramientas:
   ```bash
   brew install fluid-synth ffmpeg
   ```

4. Ejecuta el script de conversión:
   ```bash
   cd tools
   ./convert-midi.sh /ruta/a/Recursos/Midi /ruta/a/soundfont.sf2
   ```

## Mapeo de música por mapa

| Mapa ID | Nombre | Track |
|---------|--------|-------|
| 1 | Ciudad de Ullathorpe | 4 |
| 2 | Bosque Este | 3 |
| 3 | Campos del Sur | 3 |
| 4 | Bosque Profundo | 3 |
| 5 | Pantano del Sur | 9 |
| 6 | Montañas del Norte | 10 |
| 7 | Entrada a la Mazmorra | 9 |
| 8 | Costa Oeste | 17 |
| 9 | Pradera Este | 3 |
| 10 | Ruinas Antiguas | 15 |
| 11 | Ciénaga Profunda | 9 |
| 12 | Pico Nevado | 10 |
| 13 | Mazmorra Nivel 1 | 9 |
| 14 | Puerto Norte | 8 |
