#!/bin/bash
# Script para descargar y convertir la música del Argentum Online
# Descarga los MIDIs originales y un soundfont gratuito, luego los convierte a MP3

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RESOURCES_DIR="$SCRIPT_DIR/ao-resources"
SOUNDFONT_DIR="$SCRIPT_DIR/soundfonts"
SOUNDFONT_FILE="$SOUNDFONT_DIR/GeneralUser_GS.sf2"

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}=== Setup de Música para Argentum Online Web ===${NC}"
echo ""

# Verificar dependencias
echo -e "${YELLOW}Verificando dependencias...${NC}"
for cmd in fluidsynth ffmpeg git curl unzip; do
    if ! command -v $cmd &> /dev/null; then
        echo -e "${RED}Error: $cmd no está instalado${NC}"
        echo "Instalar con: brew install $cmd"
        exit 1
    fi
done
echo -e "${GREEN}Todas las dependencias están instaladas${NC}"
echo ""

# Descargar soundfont si no existe
if [ ! -f "$SOUNDFONT_FILE" ]; then
    echo -e "${YELLOW}Descargando soundfont GeneralUser GS...${NC}"
    mkdir -p "$SOUNDFONT_DIR"

    # GeneralUser GS es un soundfont gratuito de alta calidad
    SOUNDFONT_URL="https://www.dropbox.com/s/4x27l49kxcwamp5/GeneralUser_GS_1.471.zip?dl=1"

    curl -L -o "$SOUNDFONT_DIR/GeneralUser_GS.zip" "$SOUNDFONT_URL"
    unzip -o "$SOUNDFONT_DIR/GeneralUser_GS.zip" -d "$SOUNDFONT_DIR"

    # El archivo puede estar en un subdirectorio
    find "$SOUNDFONT_DIR" -name "*.sf2" -exec mv {} "$SOUNDFONT_FILE" \; 2>/dev/null || true

    # Limpiar
    rm -f "$SOUNDFONT_DIR/GeneralUser_GS.zip"
    rm -rf "$SOUNDFONT_DIR/GeneralUser GS"* 2>/dev/null || true

    if [ -f "$SOUNDFONT_FILE" ]; then
        echo -e "${GREEN}Soundfont descargado: $SOUNDFONT_FILE${NC}"
    else
        echo -e "${RED}Error descargando soundfont${NC}"
        echo "Descarga manualmente desde: https://schristiancollins.com/generaluser.php"
        exit 1
    fi
else
    echo -e "${GREEN}Soundfont ya existe: $SOUNDFONT_FILE${NC}"
fi
echo ""

# Clonar o actualizar repositorio de recursos
if [ ! -d "$RESOURCES_DIR" ]; then
    echo -e "${YELLOW}Clonando repositorio de recursos del Argentum...${NC}"
    git clone --depth 1 --filter=blob:none --sparse https://github.com/ao-org/Recursos.git "$RESOURCES_DIR"
    cd "$RESOURCES_DIR"
    git sparse-checkout set Midi
    cd "$SCRIPT_DIR"
    echo -e "${GREEN}MIDIs descargados${NC}"
else
    echo -e "${GREEN}Repositorio de recursos ya existe${NC}"
    cd "$RESOURCES_DIR"
    git pull --ff-only 2>/dev/null || true
    cd "$SCRIPT_DIR"
fi
echo ""

# Verificar que hay MIDIs
MIDI_DIR="$RESOURCES_DIR/Midi"
if [ ! -d "$MIDI_DIR" ] || [ -z "$(ls -A "$MIDI_DIR"/*.mid 2>/dev/null)" ]; then
    echo -e "${RED}Error: No se encontraron archivos MIDI en $MIDI_DIR${NC}"
    exit 1
fi

MIDI_COUNT=$(ls -1 "$MIDI_DIR"/*.mid 2>/dev/null | wc -l | tr -d ' ')
echo -e "${GREEN}Encontrados $MIDI_COUNT archivos MIDI${NC}"
echo ""

# Convertir MIDIs a MP3
echo -e "${YELLOW}Convirtiendo MIDIs a MP3...${NC}"
echo ""

"$SCRIPT_DIR/convert-midi.sh" "$MIDI_DIR" "$SOUNDFONT_FILE"

echo ""
echo -e "${GREEN}=== Completado ===${NC}"
echo "La música está lista en: public/assets/music/"
echo "Reinicia el juego para escuchar la música original."
