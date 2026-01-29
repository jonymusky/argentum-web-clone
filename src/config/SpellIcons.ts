// Íconos SVG para hechizos
// Cada ícono es un SVG de 32x32

export type SpellIconType =
  'fireball' | 'lightning' | 'ice-spike' | 'heal' | 'resurrect' |
  'poison' | 'paralyze' | 'invisibility' | 'teleport' | 'apocalypse' |
  'magic-missile' | 'earth-spike' | 'tornado' | 'meteor' | 'drain-life' |
  'shield-magic' | 'haste' | 'strength' | 'summon' | 'unknown' |
  'spark' | 'fire-storm' | 'electric-discharge' | 'cure-poison' | 'heal-major';

// SVGs como strings
const SPELL_SVGS: Record<SpellIconType, string> = {
  'fireball': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <defs>
      <radialGradient id="fireGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" style="stop-color:#FFFF00"/>
        <stop offset="40%" style="stop-color:#FF6600"/>
        <stop offset="100%" style="stop-color:#FF0000"/>
      </radialGradient>
    </defs>
    <circle cx="16" cy="16" r="10" fill="url(#fireGrad)"/>
    <path d="M16 4 Q20 10 16 14 Q22 10 20 4 Q18 8 16 4" fill="#FF6600"/>
    <path d="M8 12 Q12 14 10 18 Q8 14 4 16 Q8 12 8 12" fill="#FF6600"/>
    <path d="M24 12 Q20 14 22 18 Q24 14 28 16 Q24 12 24 12" fill="#FF6600"/>
    <circle cx="14" cy="14" r="3" fill="#FFFF88"/>
  </svg>`,

  'lightning': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <polygon points="18,2 8,16 14,16 10,30 24,14 18,14 22,2" fill="#FFD700"/>
    <polygon points="17,4 10,15 15,15 12,26 22,15 17,15 20,4" fill="#FFFF00"/>
    <polygon points="16,6 12,14 15,14 13,22 20,14 16,14 18,6" fill="#FFFFAA"/>
  </svg>`,

  'ice-spike': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <polygon points="16,2 8,28 16,22 24,28" fill="#87CEEB" stroke="#4682B4" stroke-width="1"/>
    <polygon points="16,2 12,20 16,18" fill="#ADD8E6"/>
    <polygon points="16,2 20,20 16,18" fill="#B0E0E6"/>
    <line x1="10" y1="18" x2="22" y2="18" stroke="#4682B4" stroke-width="1"/>
    <line x1="12" y1="14" x2="20" y2="14" stroke="#4682B4" stroke-width="1"/>
    <circle cx="14" cy="10" r="1" fill="#FFF"/>
    <circle cx="17" cy="16" r="1" fill="#FFF"/>
  </svg>`,

  'heal': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#228B22" fill-opacity="0.3"/>
    <path d="M16 4 L16 28" stroke="#32CD32" stroke-width="6"/>
    <path d="M4 16 L28 16" stroke="#32CD32" stroke-width="6"/>
    <path d="M16 6 L16 26" stroke="#90EE90" stroke-width="2"/>
    <path d="M6 16 L26 16" stroke="#90EE90" stroke-width="2"/>
    <circle cx="16" cy="16" r="3" fill="#ADFF2F"/>
  </svg>`,

  'resurrect': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#FFD700" fill-opacity="0.3"/>
    <path d="M16 4 L16 24" stroke="#FFD700" stroke-width="4"/>
    <path d="M8 12 L24 12" stroke="#FFD700" stroke-width="4"/>
    <path d="M16 6 L16 22" stroke="#FFFF00" stroke-width="2"/>
    <path d="M10 12 L22 12" stroke="#FFFF00" stroke-width="2"/>
    <circle cx="16" cy="8" r="2" fill="#FFF"/>
    <path d="M12 26 Q16 22 20 26" stroke="#FFD700" stroke-width="2" fill="none"/>
  </svg>`,

  'poison': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="10" fill="#006400"/>
    <circle cx="16" cy="16" r="7" fill="#228B22"/>
    <circle cx="12" cy="12" r="2" fill="#000"/>
    <circle cx="20" cy="12" r="2" fill="#000"/>
    <path d="M10 20 Q16 24 22 20" stroke="#000" stroke-width="2" fill="none"/>
    <circle cx="8" cy="8" r="3" fill="#32CD32" fill-opacity="0.6"/>
    <circle cx="24" cy="24" r="2" fill="#32CD32" fill-opacity="0.6"/>
    <circle cx="6" cy="20" r="2" fill="#32CD32" fill-opacity="0.4"/>
  </svg>`,

  'paralyze': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#4B0082" fill-opacity="0.4"/>
    <circle cx="16" cy="16" r="8" fill="#8A2BE2" fill-opacity="0.6"/>
    <path d="M16 4 L14 12 L18 10 L16 16 L20 14 L16 20" stroke="#DDA0DD" stroke-width="2" fill="none"/>
    <circle cx="16" cy="16" r="4" fill="#9400D3"/>
    <circle cx="16" cy="16" r="2" fill="#E6E6FA"/>
  </svg>`,

  'invisibility': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="none" stroke="#AAA" stroke-width="2" stroke-dasharray="4,4"/>
    <circle cx="16" cy="16" r="8" fill="none" stroke="#888" stroke-width="1" stroke-dasharray="2,2"/>
    <circle cx="12" cy="14" r="2" fill="#666" fill-opacity="0.5"/>
    <circle cx="20" cy="14" r="2" fill="#666" fill-opacity="0.5"/>
    <path d="M12 20 Q16 22 20 20" stroke="#666" stroke-width="1" fill="none" stroke-opacity="0.5"/>
  </svg>`,

  'teleport': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="26" rx="10" ry="4" fill="#9400D3" fill-opacity="0.5"/>
    <path d="M8 26 Q8 16 16 8 Q24 16 24 26" fill="none" stroke="#BA55D3" stroke-width="2"/>
    <path d="M10 24 Q10 16 16 10 Q22 16 22 24" fill="none" stroke="#DDA0DD" stroke-width="1"/>
    <circle cx="16" cy="8" r="4" fill="#9400D3"/>
    <circle cx="16" cy="8" r="2" fill="#E6E6FA"/>
    <line x1="16" y1="12" x2="16" y2="20" stroke="#BA55D3" stroke-width="1" stroke-dasharray="2,2"/>
  </svg>`,

  'apocalypse': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="14" fill="#8B0000" fill-opacity="0.3"/>
    <circle cx="16" cy="16" r="10" fill="#FF0000" fill-opacity="0.4"/>
    <polygon points="16,2 18,12 28,12 20,18 24,28 16,22 8,28 12,18 4,12 14,12" fill="#FF4500"/>
    <polygon points="16,6 17,12 22,12 18,16 20,22 16,18 12,22 14,16 10,12 15,12" fill="#FF6600"/>
    <circle cx="16" cy="14" r="3" fill="#FFFF00"/>
  </svg>`,

  'magic-missile': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="16" rx="12" ry="6" fill="#4169E1" fill-opacity="0.3" transform="rotate(-30 16 16)"/>
    <path d="M6 22 Q10 18 16 16 Q22 14 28 10" stroke="#6495ED" stroke-width="3" fill="none"/>
    <path d="M8 20 Q12 17 16 16 Q20 15 26 12" stroke="#87CEEB" stroke-width="1" fill="none"/>
    <circle cx="26" cy="10" r="4" fill="#4169E1"/>
    <circle cx="26" cy="10" r="2" fill="#ADD8E6"/>
    <circle cx="10" cy="20" r="2" fill="#4169E1" fill-opacity="0.5"/>
    <circle cx="6" cy="22" r="1" fill="#4169E1" fill-opacity="0.3"/>
  </svg>`,

  'earth-spike': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="28" rx="12" ry="3" fill="#8B4513"/>
    <polygon points="8,28 10,14 12,28" fill="#A0522D"/>
    <polygon points="14,28 16,6 18,28" fill="#8B4513"/>
    <polygon points="20,28 22,12 24,28" fill="#A0522D"/>
    <polygon points="15,28 16,8 17,28" fill="#D2691E"/>
    <polygon points="9,28 10,16 11,28" fill="#CD853F"/>
    <polygon points="21,28 22,14 23,28" fill="#CD853F"/>
  </svg>`,

  'tornado': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="6" rx="10" ry="4" fill="none" stroke="#87CEEB" stroke-width="2"/>
    <ellipse cx="16" cy="12" rx="8" ry="3" fill="none" stroke="#ADD8E6" stroke-width="2"/>
    <ellipse cx="16" cy="18" rx="6" ry="2" fill="none" stroke="#B0E0E6" stroke-width="2"/>
    <ellipse cx="16" cy="24" rx="4" ry="2" fill="none" stroke="#E0FFFF" stroke-width="2"/>
    <path d="M8 6 Q12 12 12 18 Q12 24 16 28" stroke="#87CEEB" stroke-width="1" fill="none"/>
    <path d="M24 6 Q20 12 20 18 Q20 24 16 28" stroke="#87CEEB" stroke-width="1" fill="none"/>
  </svg>`,

  'meteor': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M4 4 L8 8 L6 10 L10 12 L8 14 L20 20" stroke="#FF6600" stroke-width="2" fill="none"/>
    <path d="M6 2 L10 8 L8 10 L12 14" stroke="#FF9900" stroke-width="1" fill="none"/>
    <circle cx="22" cy="22" r="8" fill="#8B0000"/>
    <circle cx="22" cy="22" r="6" fill="#CD5C5C"/>
    <circle cx="20" cy="20" r="3" fill="#FF6347"/>
    <circle cx="19" cy="19" r="1" fill="#FFA07A"/>
    <path d="M26 28 Q30 26 28 22" stroke="#FF4500" stroke-width="2" fill="none"/>
    <path d="M28 26 Q30 24 28 20" stroke="#FF6600" stroke-width="1" fill="none"/>
  </svg>`,

  'drain-life': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#2F0000" fill-opacity="0.5"/>
    <path d="M16 6 Q22 10 22 16 Q22 22 16 26 Q10 22 10 16 Q10 10 16 6" fill="#8B0000"/>
    <path d="M16 8 Q20 11 20 16 Q20 21 16 24 Q12 21 12 16 Q12 11 16 8" fill="#DC143C"/>
    <path d="M16 10 L18 14 L16 18 L14 14 Z" fill="#FF6666"/>
    <path d="M8 8 Q12 12 16 16" stroke="#FF0000" stroke-width="1" fill="none" stroke-dasharray="2,2"/>
    <path d="M24 8 Q20 12 16 16" stroke="#FF0000" stroke-width="1" fill="none" stroke-dasharray="2,2"/>
    <path d="M8 24 Q12 20 16 16" stroke="#FF0000" stroke-width="1" fill="none" stroke-dasharray="2,2"/>
    <path d="M24 24 Q20 20 16 16" stroke="#FF0000" stroke-width="1" fill="none" stroke-dasharray="2,2"/>
  </svg>`,

  'shield-magic': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M6 6 L26 6 L26 18 Q26 28 16 30 Q6 28 6 18 Z" fill="#4169E1" fill-opacity="0.4" stroke="#6495ED" stroke-width="2"/>
    <path d="M10 10 L22 10 L22 16 Q22 24 16 26 Q10 24 10 16 Z" fill="#6495ED" fill-opacity="0.3"/>
    <circle cx="16" cy="16" r="4" fill="#00BFFF" fill-opacity="0.6"/>
    <circle cx="16" cy="16" r="2" fill="#E0FFFF"/>
    <path d="M8 8 L8 12" stroke="#ADD8E6" stroke-width="1"/>
    <path d="M24 8 L24 12" stroke="#ADD8E6" stroke-width="1"/>
    <path d="M12 24 L16 26 L20 24" stroke="#ADD8E6" stroke-width="1" fill="none"/>
  </svg>`,

  'haste': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M4 16 L12 16" stroke="#FFD700" stroke-width="2"/>
    <path d="M6 12 L14 12" stroke="#FFA500" stroke-width="2"/>
    <path d="M4 20 L12 20" stroke="#FFA500" stroke-width="2"/>
    <polygon points="14,8 28,16 14,24" fill="#FFD700"/>
    <polygon points="16,10 24,16 16,22" fill="#FFFF00"/>
    <polygon points="18,12 22,16 18,20" fill="#FFFFAA"/>
  </svg>`,

  'strength': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M4 14 Q4 10 8 10 L12 10 L12 8 Q12 4 16 4 Q20 4 20 8 L20 10 L24 10 Q28 10 28 14 L28 18 Q28 22 24 22 L20 22 L20 24 Q20 28 16 28 Q12 28 12 24 L12 22 L8 22 Q4 22 4 18 Z" fill="#DC143C"/>
    <path d="M6 14 Q6 12 8 12 L12 12 L12 8 Q12 6 16 6 Q18 6 18 8 L18 12 L24 12 Q26 12 26 14 L26 18 Q26 20 24 20 L18 20 L18 24 Q18 26 16 26 Q14 26 14 24 L14 20 L8 20 Q6 20 6 18 Z" fill="#FF4444"/>
    <rect x="14" y="12" width="4" height="8" fill="#FF6666"/>
    <rect x="10" y="14" width="12" height="4" fill="#FF6666"/>
  </svg>`,

  'summon': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="none" stroke="#9400D3" stroke-width="1"/>
    <polygon points="16,4 19,13 28,13 21,19 24,28 16,22 8,28 11,19 4,13 13,13" fill="none" stroke="#BA55D3" stroke-width="1"/>
    <circle cx="16" cy="16" r="6" fill="#9400D3" fill-opacity="0.4"/>
    <circle cx="16" cy="16" r="3" fill="#DDA0DD"/>
    <circle cx="16" cy="16" r="1" fill="#FFF"/>
    <circle cx="10" cy="10" r="1" fill="#BA55D3"/>
    <circle cx="22" cy="10" r="1" fill="#BA55D3"/>
    <circle cx="10" cy="22" r="1" fill="#BA55D3"/>
    <circle cx="22" cy="22" r="1" fill="#BA55D3"/>
  </svg>`,

  'unknown': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#404080" stroke="#6060A0" stroke-width="1"/>
    <text x="16" y="22" font-size="16" fill="#8080C0" text-anchor="middle" font-weight="bold">?</text>
  </svg>`,

  // === NUEVOS ICONOS ESPECÍFICOS ===

  'spark': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="8" fill="#FFFF00" fill-opacity="0.3"/>
    <path d="M16 4 L14 14 L18 12 L16 28" stroke="#FFD700" stroke-width="3" fill="none"/>
    <path d="M16 6 L14.5 14 L17.5 12 L16 26" stroke="#FFFF00" stroke-width="1.5" fill="none"/>
    <circle cx="16" cy="16" r="3" fill="#FFFFAA"/>
    <circle cx="12" cy="10" r="1.5" fill="#FFD700"/>
    <circle cx="20" cy="22" r="1.5" fill="#FFD700"/>
  </svg>`,

  'fire-storm': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#FF4400" fill-opacity="0.2"/>
    <path d="M8 4 L10 12 L6 10 L8 18" stroke="#FF6600" stroke-width="2" fill="none"/>
    <path d="M16 2 L18 10 L14 8 L16 16" stroke="#FF4400" stroke-width="2" fill="none"/>
    <path d="M24 4 L26 12 L22 10 L24 18" stroke="#FF6600" stroke-width="2" fill="none"/>
    <path d="M12 10 L14 18 L10 16 L12 24" stroke="#FF8800" stroke-width="2" fill="none"/>
    <path d="M20 10 L22 18 L18 16 L20 24" stroke="#FF8800" stroke-width="2" fill="none"/>
    <ellipse cx="16" cy="28" rx="10" ry="3" fill="#FF4400" fill-opacity="0.5"/>
    <circle cx="10" cy="14" r="2" fill="#FFFF00"/>
    <circle cx="16" cy="10" r="2" fill="#FFFF00"/>
    <circle cx="22" cy="14" r="2" fill="#FFFF00"/>
  </svg>`,

  'electric-discharge': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#FFFF00" fill-opacity="0.2"/>
    <circle cx="16" cy="16" r="8" fill="#FFD700" fill-opacity="0.3"/>
    <path d="M16 4 L12 14 L20 14 L8 28" stroke="#FFD700" stroke-width="2" fill="none"/>
    <path d="M16 4 L20 14 L12 14 L24 28" stroke="#FFD700" stroke-width="2" fill="none"/>
    <circle cx="16" cy="16" r="4" fill="#FFFF00"/>
    <circle cx="16" cy="16" r="2" fill="#FFFFAA"/>
    <circle cx="8" cy="12" r="1" fill="#FFD700"/>
    <circle cx="24" cy="12" r="1" fill="#FFD700"/>
    <circle cx="8" cy="20" r="1" fill="#FFD700"/>
    <circle cx="24" cy="20" r="1" fill="#FFD700"/>
  </svg>`,

  'cure-poison': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="12" fill="#00FF00" fill-opacity="0.2"/>
    <path d="M16 4 L16 28" stroke="#32CD32" stroke-width="4"/>
    <path d="M4 16 L28 16" stroke="#32CD32" stroke-width="4"/>
    <path d="M16 6 L16 26" stroke="#90EE90" stroke-width="2"/>
    <path d="M6 16 L26 16" stroke="#90EE90" stroke-width="2"/>
    <circle cx="16" cy="16" r="4" fill="#228B22"/>
    <circle cx="16" cy="16" r="2" fill="#ADFF2F"/>
    <circle cx="8" cy="8" r="2" fill="#32CD32" fill-opacity="0.6"/>
    <circle cx="24" cy="8" r="2" fill="#32CD32" fill-opacity="0.6"/>
    <circle cx="8" cy="24" r="2" fill="#32CD32" fill-opacity="0.6"/>
    <circle cx="24" cy="24" r="2" fill="#32CD32" fill-opacity="0.6"/>
  </svg>`,

  'heal-major': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="14" fill="#228B22" fill-opacity="0.3"/>
    <circle cx="16" cy="16" r="10" fill="#32CD32" fill-opacity="0.2"/>
    <path d="M16 2 L16 30" stroke="#32CD32" stroke-width="8"/>
    <path d="M2 16 L30 16" stroke="#32CD32" stroke-width="8"/>
    <path d="M16 4 L16 28" stroke="#90EE90" stroke-width="4"/>
    <path d="M4 16 L28 16" stroke="#90EE90" stroke-width="4"/>
    <circle cx="16" cy="16" r="4" fill="#ADFF2F"/>
    <circle cx="16" cy="16" r="2" fill="#FFFFFF"/>
    <circle cx="6" cy="6" r="1.5" fill="#90EE90"/>
    <circle cx="26" cy="6" r="1.5" fill="#90EE90"/>
    <circle cx="6" cy="26" r="1.5" fill="#90EE90"/>
    <circle cx="26" cy="26" r="1.5" fill="#90EE90"/>
  </svg>`
};

// Mapeo de spell ID a ícono - debe coincidir con SpellDefinitions.ts
export function getSpellIconType(spellId: number): SpellIconType {
  switch (spellId) {
    // === HECHIZOS DE CURACIÓN ===
    case 1: return 'heal';              // Curar Heridas Leves
    case 2: return 'heal-major';        // Curar Heridas Graves (icono más grande)
    case 3: return 'cure-poison';       // Curar Veneno (icono de naturaleza curativa)

    // === HECHIZOS DE DAÑO ARCANO ===
    case 4: return 'magic-missile';     // Dardo Mágico

    // === HECHIZOS ELÉCTRICOS ===
    case 5: return 'lightning';         // Flecha Eléctrica
    case 7: return 'electric-discharge'; // Descarga Eléctrica (área)
    case 20: return 'spark';            // Chispa (básico)

    // === HECHIZOS DE FUEGO ===
    case 6: return 'fire-storm';        // Tormenta de Fuego (lluvia de fuego)
    case 30: return 'fireball';         // Bola de Fuego

    // === HECHIZOS DE CONTROL ===
    case 8: return 'paralyze';          // Paralizar
    case 9: return 'ice-spike';         // Inmovilizar (freeze)

    // === HECHIZOS DE UTILIDAD ===
    case 10: return 'invisibility';     // Invisibilidad

    // === HECHIZOS DE INVOCACIÓN ===
    case 11: return 'summon';           // Invocar Elemental

    // === HECHIZOS DE ALTO NIVEL ===
    case 12: return 'apocalypse';       // Apocalipsis
    case 13: return 'resurrect';        // Resucitar

    // === HECHIZOS DE HIELO ===
    case 40: return 'ice-spike';        // Rayo de Escarcha

    // Fallback
    default: return 'unknown';
  }
}

// Obtener el SVG como data URL
export function getSpellIconDataUrl(iconType: SpellIconType): string {
  const svg = SPELL_SVGS[iconType] || SPELL_SVGS['unknown'];
  return 'data:image/svg+xml;base64,' + btoa(svg);
}

// Obtener todos los tipos de íconos de hechizos
export function getAllSpellIconTypes(): SpellIconType[] {
  return Object.keys(SPELL_SVGS) as SpellIconType[];
}
