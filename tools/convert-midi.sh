#!/bin/bash
# Script para convertir MIDIs del Argentum Online a MP3
# Requiere: fluidsynth, ffmpeg, y un soundfont (.sf2)
#
# Uso: ./convert-midi.sh <carpeta_midis> <soundfont.sf2>
# Ejemplo: ./convert-midi.sh ~/Recursos/Midi /usr/share/sounds/sf2/FluidR3_GM.sf2

MIDI_DIR="${1:-./midi}"
SOUNDFONT="${2:-./GeneralUser_GS.sf2}"
OUTPUT_DIR="../public/assets/music"

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}=== Convertidor de MIDI a MP3 para Argentum Online ===${NC}"
echo ""

# Verificar dependencias
if ! command -v fluidsynth &> /dev/null; then
    echo -e "${RED}Error: fluidsynth no está instalado${NC}"
    echo "Instalar con: brew install fluid-synth"
    exit 1
fi

if ! command -v ffmpeg &> /dev/null; then
    echo -e "${RED}Error: ffmpeg no está instalado${NC}"
    echo "Instalar con: brew install ffmpeg"
    exit 1
fi

# Verificar soundfont
if [ ! -f "$SOUNDFONT" ]; then
    echo -e "${RED}Error: Soundfont no encontrado: $SOUNDFONT${NC}"
    echo ""
    echo "Opciones de soundfonts gratuitos:"
    echo "1. GeneralUser GS: https://schristiancollins.com/generaluser.php"
    echo "2. FluidR3_GM: brew install fluid-synth (incluye uno)"
    echo "3. MuseScore: https://musescore.org/en/handbook/3/soundfonts-and-sfz-files"
    echo ""
    echo "Descarga uno y pásalo como segundo argumento"
    exit 1
fi

# Verificar directorio de MIDIs
if [ ! -d "$MIDI_DIR" ]; then
    echo -e "${RED}Error: Directorio de MIDIs no encontrado: $MIDI_DIR${NC}"
    echo ""
    echo "Los MIDIs del Argentum están en: https://github.com/ao-org/Recursos/tree/master/Midi"
    exit 1
fi

# Crear directorio de salida
mkdir -p "$OUTPUT_DIR"

echo -e "${YELLOW}Soundfont: $SOUNDFONT${NC}"
echo -e "${YELLOW}Directorio MIDI: $MIDI_DIR${NC}"
echo -e "${YELLOW}Salida: $OUTPUT_DIR${NC}"
echo ""

# Mapeo de nombres de archivo a números de pista
declare -A TRACK_MAP
TRACK_MAP["1"]="1"   # Cueva misteriosa
TRACK_MAP["2"]="2"   # Creación de personajes
TRACK_MAP["3"]="3"   # Bosque
TRACK_MAP["4"]="4"   # Ullathorpe
TRACK_MAP["5"]="5"   # Nix
TRACK_MAP["6"]="6"   # Intro
TRACK_MAP["7"]="7"   # Newbie dungeon
TRACK_MAP["8"]="8"   # Isla pirata
TRACK_MAP["9"]="9"   # Catacumbas
TRACK_MAP["10"]="10" # Desierto
TRACK_MAP["11"]="11" # Barrios bajos
TRACK_MAP["12"]="12" # Banderbill norte
TRACK_MAP["13"]="13" # Banderbill central
TRACK_MAP["14"]="14" # Prisión
TRACK_MAP["15"]="15" # Dungeon Marabel
TRACK_MAP["16"]="16" # Lindos
TRACK_MAP["17"]="17" # Mar
TRACK_MAP["18"]="18" # Dungeon Veril
TRACK_MAP["19"]="19" # Nueva esperanza
TRACK_MAP["20"]="20" # Arghal

converted=0
failed=0

# Convertir cada MIDI
for midi_file in "$MIDI_DIR"/*.mid "$MIDI_DIR"/*.midi; do
    [ -f "$midi_file" ] || continue

    filename=$(basename "$midi_file")
    # Extraer número del nombre (ej: "3.mid" -> "3")
    track_num="${filename%.*}"

    output_file="$OUTPUT_DIR/${track_num}.mp3"
    temp_wav="/tmp/ao_midi_${track_num}.wav"

    echo -n "Convirtiendo $filename -> ${track_num}.mp3 ... "

    # MIDI -> WAV (usando fluidsynth)
    fluidsynth -ni "$SOUNDFONT" "$midi_file" -F "$temp_wav" -r 44100 2>/dev/null

    if [ $? -eq 0 ] && [ -f "$temp_wav" ]; then
        # WAV -> MP3 (usando ffmpeg)
        ffmpeg -y -i "$temp_wav" -acodec libmp3lame -ab 192k "$output_file" 2>/dev/null

        if [ $? -eq 0 ]; then
            echo -e "${GREEN}OK${NC}"
            ((converted++))
            rm "$temp_wav"
        else
            echo -e "${RED}Error en ffmpeg${NC}"
            ((failed++))
        fi
    else
        echo -e "${RED}Error en fluidsynth${NC}"
        ((failed++))
    fi
done

echo ""
echo -e "${GREEN}Convertidos: $converted${NC}"
if [ $failed -gt 0 ]; then
    echo -e "${RED}Fallidos: $failed${NC}"
fi

echo ""
echo "Los archivos MP3 están en: $OUTPUT_DIR"
echo "El juego los cargará automáticamente."
