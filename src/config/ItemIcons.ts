// Íconos SVG para items del inventario
// Cada ícono es un SVG de 32x32 optimizado para pixel art style

export type ItemIconType = 'potion-red' | 'potion-blue' | 'potion-yellow' | 'potion-green' |
  'sword' | 'axe' | 'dagger' | 'staff' | 'bow' |
  'shield-wood' | 'shield-iron' | 'helmet' | 'armor' | 'boots' |
  'apple' | 'bread' | 'cheese' | 'meat' | 'fish' | 'water' | 'beer' |
  'iron' | 'gold-ore' | 'wood' | 'leather' | 'cloth' | 'gem-red' | 'gem-blue' |
  'bone' | 'fang' | 'venom' | 'feather' | 'pearl' |
  'gold-coins' | 'key' | 'key-rusty' | 'scroll' | 'amulet' |
  'unknown';

// SVGs como data URLs
const ITEM_SVGS: Record<ItemIconType, string> = {
  // === POCIONES ===
  'potion-red': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="12" y="4" width="8" height="4" fill="#8B4513"/>
    <rect x="10" y="8" width="12" height="2" fill="#A0522D"/>
    <path d="M10 10 L8 16 L8 26 Q8 28 10 28 L22 28 Q24 28 24 26 L24 16 L22 10 Z" fill="#E8E8E8" fill-opacity="0.3" stroke="#AAA" stroke-width="1"/>
    <path d="M9 17 L9 26 Q9 27 10 27 L22 27 Q23 27 23 26 L23 17 Z" fill="#FF2020"/>
    <path d="M10 17 L10 25 L12 25 L12 17 Z" fill="#FF6666" fill-opacity="0.5"/>
    <circle cx="20" cy="22" r="2" fill="#FF8888" fill-opacity="0.4"/>
  </svg>`,

  'potion-blue': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="12" y="4" width="8" height="4" fill="#8B4513"/>
    <rect x="10" y="8" width="12" height="2" fill="#A0522D"/>
    <path d="M10 10 L8 16 L8 26 Q8 28 10 28 L22 28 Q24 28 24 26 L24 16 L22 10 Z" fill="#E8E8E8" fill-opacity="0.3" stroke="#AAA" stroke-width="1"/>
    <path d="M9 17 L9 26 Q9 27 10 27 L22 27 Q23 27 23 26 L23 17 Z" fill="#2060FF"/>
    <path d="M10 17 L10 25 L12 25 L12 17 Z" fill="#6699FF" fill-opacity="0.5"/>
    <circle cx="20" cy="22" r="2" fill="#88AAFF" fill-opacity="0.4"/>
  </svg>`,

  'potion-yellow': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="12" y="4" width="8" height="4" fill="#8B4513"/>
    <rect x="10" y="8" width="12" height="2" fill="#A0522D"/>
    <path d="M10 10 L8 16 L8 26 Q8 28 10 28 L22 28 Q24 28 24 26 L24 16 L22 10 Z" fill="#E8E8E8" fill-opacity="0.3" stroke="#AAA" stroke-width="1"/>
    <path d="M9 17 L9 26 Q9 27 10 27 L22 27 Q23 27 23 26 L23 17 Z" fill="#FFD700"/>
    <path d="M10 17 L10 25 L12 25 L12 17 Z" fill="#FFEE66" fill-opacity="0.5"/>
    <circle cx="20" cy="22" r="2" fill="#FFFF88" fill-opacity="0.4"/>
  </svg>`,

  'potion-green': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="12" y="4" width="8" height="4" fill="#8B4513"/>
    <rect x="10" y="8" width="12" height="2" fill="#A0522D"/>
    <path d="M10 10 L8 16 L8 26 Q8 28 10 28 L22 28 Q24 28 24 26 L24 16 L22 10 Z" fill="#E8E8E8" fill-opacity="0.3" stroke="#AAA" stroke-width="1"/>
    <path d="M9 17 L9 26 Q9 27 10 27 L22 27 Q23 27 23 26 L23 17 Z" fill="#20CC20"/>
    <path d="M10 17 L10 25 L12 25 L12 17 Z" fill="#66FF66" fill-opacity="0.5"/>
    <circle cx="20" cy="22" r="2" fill="#88FF88" fill-opacity="0.4"/>
  </svg>`,

  // === ARMAS ===
  'sword': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M6 26 L8 28 L12 24 L14 26 L16 24 L26 6 L24 4 L6 14 L4 16 L6 18 L2 22 Z" fill="#C0C0C0" stroke="#808080" stroke-width="1"/>
    <path d="M24 6 L8 18" stroke="#E8E8E8" stroke-width="2"/>
    <rect x="10" y="20" width="6" height="3" fill="#8B4513" rx="1"/>
    <circle cx="13" cy="21.5" r="1" fill="#FFD700"/>
  </svg>`,

  'dagger': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M10 24 L12 26 L14 24 L24 8 L22 6 L8 16 L6 18 Z" fill="#C0C0C0" stroke="#808080" stroke-width="1"/>
    <path d="M22 8 L10 18" stroke="#E8E8E8" stroke-width="1.5"/>
    <rect x="8" y="20" width="5" height="3" fill="#4A3728" rx="1"/>
  </svg>`,

  'axe': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="14" y="8" width="4" height="20" fill="#8B4513" stroke="#5D3A1A" stroke-width="1"/>
    <path d="M8 6 Q6 8 6 12 L6 16 Q6 18 10 18 L18 18 L18 6 Q14 4 8 6 Z" fill="#707070" stroke="#505050" stroke-width="1"/>
    <path d="M10 8 L10 16" stroke="#909090" stroke-width="2"/>
  </svg>`,

  'staff': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="14" y="8" width="4" height="22" fill="#8B4513" stroke="#5D3A1A" stroke-width="1" rx="1"/>
    <circle cx="16" cy="6" r="5" fill="#9932CC" stroke="#6B238E" stroke-width="1"/>
    <circle cx="16" cy="6" r="3" fill="#DA70D6"/>
    <circle cx="15" cy="5" r="1" fill="#FFB6C1"/>
  </svg>`,

  'bow': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M8 4 Q4 16 8 28" fill="none" stroke="#8B4513" stroke-width="3"/>
    <path d="M8 4 Q4 16 8 28" fill="none" stroke="#A0522D" stroke-width="1.5"/>
    <line x1="8" y1="4" x2="8" y2="28" stroke="#D2B48C" stroke-width="1"/>
    <line x1="8" y1="16" x2="26" y2="16" stroke="#8B4513" stroke-width="2"/>
    <polygon points="26,16 22,14 22,18" fill="#808080"/>
  </svg>`,

  // === ESCUDOS Y ARMADURAS ===
  'shield-wood': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M6 6 L26 6 L26 18 Q26 28 16 30 Q6 28 6 18 Z" fill="#DEB887" stroke="#8B4513" stroke-width="2"/>
    <path d="M10 8 L10 20" stroke="#A0522D" stroke-width="1"/>
    <path d="M16 8 L16 26" stroke="#A0522D" stroke-width="1"/>
    <path d="M22 8 L22 20" stroke="#A0522D" stroke-width="1"/>
    <circle cx="16" cy="14" r="3" fill="#8B4513"/>
  </svg>`,

  'shield-iron': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M6 6 L26 6 L26 18 Q26 28 16 30 Q6 28 6 18 Z" fill="#808080" stroke="#404040" stroke-width="2"/>
    <path d="M6 6 L26 6 L26 18 Q26 28 16 30 Q6 28 6 18 Z" fill="url(#metalGradient)"/>
    <path d="M10 8 L22 8 L22 16 Q22 24 16 26 Q10 24 10 16 Z" fill="none" stroke="#A0A0A0" stroke-width="1"/>
    <circle cx="16" cy="14" r="4" fill="#606060" stroke="#404040"/>
    <circle cx="16" cy="14" r="2" fill="#FFD700"/>
    <defs>
      <linearGradient id="metalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#A0A0A0;stop-opacity:0.3"/>
        <stop offset="100%" style="stop-color:#404040;stop-opacity:0.3"/>
      </linearGradient>
    </defs>
  </svg>`,

  'helmet': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="20" rx="10" ry="8" fill="#808080" stroke="#404040" stroke-width="1"/>
    <path d="M6 18 Q6 8 16 6 Q26 8 26 18" fill="#909090" stroke="#404040" stroke-width="1"/>
    <rect x="6" y="18" width="20" height="4" fill="#707070"/>
    <path d="M10 22 L10 28" stroke="#606060" stroke-width="2"/>
    <path d="M22 22 L22 28" stroke="#606060" stroke-width="2"/>
    <path d="M14 22 L14 26 L18 26 L18 22" fill="#404040"/>
  </svg>`,

  'armor': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M8 8 L24 8 L26 12 L24 28 L8 28 L6 12 Z" fill="#8B4513" stroke="#5D3A1A" stroke-width="1"/>
    <path d="M10 10 L22 10 L23 12 L22 26 L10 26 L9 12 Z" fill="#A0522D"/>
    <path d="M14 8 L14 14 L16 16 L18 14 L18 8" fill="none" stroke="#5D3A1A" stroke-width="1"/>
    <circle cx="12" cy="18" r="1" fill="#FFD700"/>
    <circle cx="20" cy="18" r="1" fill="#FFD700"/>
    <line x1="10" y1="22" x2="22" y2="22" stroke="#5D3A1A" stroke-width="1"/>
  </svg>`,

  'boots': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M8 6 L14 6 L14 20 L4 20 L4 26 L18 26 L18 20 L14 20" fill="#8B4513" stroke="#5D3A1A" stroke-width="1"/>
    <path d="M18 6 L24 6 L24 20 L28 20 L28 26 L14 26 L14 20 L18 20" fill="#A0522D" stroke="#5D3A1A" stroke-width="1"/>
    <line x1="8" y1="10" x2="14" y2="10" stroke="#5D3A1A" stroke-width="1"/>
    <line x1="18" y1="10" x2="24" y2="10" stroke="#704020" stroke-width="1"/>
  </svg>`,

  // === COMIDA ===
  'apple': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="18" rx="10" ry="10" fill="#FF4444"/>
    <ellipse cx="14" cy="16" rx="8" ry="8" fill="#FF6666"/>
    <path d="M16 8 Q18 4 20 6" stroke="#228B22" stroke-width="2" fill="none"/>
    <ellipse cx="18" cy="6" rx="3" ry="2" fill="#228B22"/>
    <ellipse cx="12" cy="14" rx="2" ry="3" fill="#FF8888" fill-opacity="0.5"/>
  </svg>`,

  'bread': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="20" rx="12" ry="8" fill="#DEB887"/>
    <ellipse cx="16" cy="18" rx="11" ry="6" fill="#F4A460"/>
    <path d="M6 18 Q16 12 26 18" fill="#D2691E"/>
    <path d="M10 16 Q16 14 22 16" stroke="#8B4513" stroke-width="1" fill="none"/>
  </svg>`,

  'cheese': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M4 24 L16 8 L28 24 Z" fill="#FFD700"/>
    <path d="M4 24 L28 24 L28 28 L4 28 Z" fill="#DAA520"/>
    <circle cx="10" cy="22" r="2" fill="#FFA500"/>
    <circle cx="18" cy="20" r="3" fill="#FFA500"/>
    <circle cx="14" cy="16" r="1.5" fill="#FFA500"/>
    <circle cx="22" cy="24" r="1.5" fill="#B8860B"/>
  </svg>`,

  'meat': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="18" cy="18" rx="10" ry="8" fill="#8B4513"/>
    <ellipse cx="17" cy="17" rx="8" ry="6" fill="#CD853F"/>
    <ellipse cx="16" cy="16" rx="6" ry="4" fill="#DC143C"/>
    <path d="M6 20 Q4 22 6 24 L8 22" fill="#F5F5DC" stroke="#DEB887" stroke-width="1"/>
    <path d="M26 14 Q28 12 26 10 L24 12" fill="#F5F5DC" stroke="#DEB887" stroke-width="1"/>
  </svg>`,

  'fish': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="16" rx="12" ry="6" fill="#4682B4"/>
    <polygon points="28,16 32,12 32,20" fill="#4682B4"/>
    <ellipse cx="14" cy="14" rx="10" ry="5" fill="#5F9EA0"/>
    <circle cx="8" cy="14" r="2" fill="#000"/>
    <circle cx="7" cy="13" r="1" fill="#FFF"/>
    <path d="M12 18 Q16 20 20 18" stroke="#2F4F4F" stroke-width="1" fill="none"/>
  </svg>`,

  'water': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M10 4 L10 10 L6 10 L6 28 L26 28 L26 10 L22 10 L22 4 Z" fill="#E8E8E8" fill-opacity="0.4" stroke="#AAA" stroke-width="1"/>
    <rect x="7" y="14" width="18" height="13" fill="#40A0FF" fill-opacity="0.8"/>
    <rect x="8" y="14" width="3" height="12" fill="#80C0FF" fill-opacity="0.5"/>
  </svg>`,

  'beer': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="8" y="8" width="16" height="20" rx="2" fill="#D2B48C" stroke="#8B4513" stroke-width="1"/>
    <rect x="9" y="12" width="14" height="15" fill="#DAA520"/>
    <rect x="10" y="12" width="3" height="14" fill="#FFD700" fill-opacity="0.5"/>
    <ellipse cx="16" cy="10" rx="6" ry="3" fill="#FFFAF0"/>
    <circle cx="12" cy="9" r="1" fill="#FFF"/>
    <circle cx="18" cy="10" r="1.5" fill="#FFF"/>
    <rect x="24" y="12" width="4" height="12" rx="1" fill="#D2B48C" stroke="#8B4513"/>
  </svg>`,

  // === MATERIALES ===
  'iron': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <polygon points="6,20 12,8 26,12 20,24" fill="#708090"/>
    <polygon points="6,20 12,8 16,10 10,22" fill="#A9A9A9"/>
    <polygon points="12,8 26,12 22,14 16,10" fill="#C0C0C0"/>
    <path d="M10 14 L14 12 L18 16" stroke="#505050" stroke-width="1" fill="none"/>
  </svg>`,

  'gold-ore': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <polygon points="6,20 12,8 26,12 20,24" fill="#8B7355"/>
    <polygon points="6,20 12,8 16,10 10,22" fill="#A08060"/>
    <circle cx="14" cy="14" r="3" fill="#FFD700"/>
    <circle cx="18" cy="18" r="2" fill="#FFD700"/>
    <circle cx="10" cy="18" r="1.5" fill="#DAA520"/>
  </svg>`,

  'wood': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="4" y="10" width="24" height="12" fill="#8B4513"/>
    <rect x="4" y="10" width="24" height="12" fill="#A0522D"/>
    <ellipse cx="6" cy="16" rx="2" ry="6" fill="#8B4513" stroke="#5D3A1A"/>
    <ellipse cx="26" cy="16" rx="2" ry="6" fill="#DEB887" stroke="#8B4513"/>
    <circle cx="26" cy="16" r="3" fill="#D2691E"/>
    <circle cx="26" cy="16" r="1.5" fill="#8B4513"/>
    <path d="M8 12 Q16 10 24 12" stroke="#5D3A1A" stroke-width="0.5" fill="none"/>
    <path d="M8 16 Q16 14 24 16" stroke="#5D3A1A" stroke-width="0.5" fill="none"/>
  </svg>`,

  'leather': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M6 8 Q4 16 8 24 L24 24 Q28 16 26 8 Z" fill="#8B4513"/>
    <path d="M8 10 Q6 16 10 22 L22 22 Q26 16 24 10 Z" fill="#A0522D"/>
    <path d="M10 12 L12 20" stroke="#5D3A1A" stroke-width="1"/>
    <path d="M20 12 L18 20" stroke="#5D3A1A" stroke-width="1"/>
  </svg>`,

  'cloth': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="6" y="8" width="20" height="16" fill="#DDD"/>
    <rect x="6" y="8" width="20" height="16" fill="#E8E8FF"/>
    <path d="M6 12 L26 12" stroke="#AAA" stroke-width="0.5"/>
    <path d="M6 16 L26 16" stroke="#AAA" stroke-width="0.5"/>
    <path d="M6 20 L26 20" stroke="#AAA" stroke-width="0.5"/>
    <path d="M10 8 L10 24" stroke="#AAA" stroke-width="0.5"/>
    <path d="M16 8 L16 24" stroke="#AAA" stroke-width="0.5"/>
    <path d="M22 8 L22 24" stroke="#AAA" stroke-width="0.5"/>
  </svg>`,

  'gem-red': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <polygon points="16,4 26,12 22,28 10,28 6,12" fill="#FF0000" stroke="#8B0000" stroke-width="1"/>
    <polygon points="16,4 20,12 16,24 12,12" fill="#FF4444"/>
    <polygon points="16,4 12,12 6,12" fill="#FF6666"/>
    <path d="M12 12 L16 24 L10 28" fill="#CC0000"/>
  </svg>`,

  'gem-blue': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <polygon points="16,4 26,12 22,28 10,28 6,12" fill="#0066FF" stroke="#000080" stroke-width="1"/>
    <polygon points="16,4 20,12 16,24 12,12" fill="#4488FF"/>
    <polygon points="16,4 12,12 6,12" fill="#66AAFF"/>
    <path d="M12 12 L16 24 L10 28" fill="#0044CC"/>
  </svg>`,

  'bone': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="10" y="14" width="12" height="4" fill="#F5F5DC" rx="2"/>
    <circle cx="8" cy="12" r="3" fill="#F5F5DC"/>
    <circle cx="8" cy="20" r="3" fill="#F5F5DC"/>
    <circle cx="24" cy="12" r="3" fill="#F5F5DC"/>
    <circle cx="24" cy="20" r="3" fill="#F5F5DC"/>
    <circle cx="8" cy="12" r="1.5" fill="#DEB887"/>
    <circle cx="24" cy="20" r="1.5" fill="#DEB887"/>
  </svg>`,

  'fang': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M12 6 Q10 16 14 28 Q16 30 18 28 Q22 16 20 6 Q16 4 12 6 Z" fill="#F5F5DC" stroke="#DEB887" stroke-width="1"/>
    <path d="M14 8 Q13 16 15 24" stroke="#FFF" stroke-width="1" fill="none"/>
  </svg>`,

  'venom': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="16" cy="20" rx="8" ry="8" fill="#006400"/>
    <ellipse cx="16" cy="18" rx="6" ry="6" fill="#228B22"/>
    <circle cx="14" cy="16" r="2" fill="#32CD32"/>
    <circle cx="18" cy="20" r="1.5" fill="#32CD32"/>
    <path d="M12 10 Q16 6 20 10" stroke="#228B22" stroke-width="2" fill="none"/>
    <circle cx="12" cy="10" r="2" fill="#006400"/>
    <circle cx="20" cy="10" r="2" fill="#006400"/>
  </svg>`,

  'feather': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M16 4 Q8 12 8 20 Q8 28 16 28 Q12 20 16 4" fill="#1a1a1a"/>
    <path d="M16 4 Q24 12 24 20 Q24 28 16 28 Q20 20 16 4" fill="#333"/>
    <path d="M16 4 L16 28" stroke="#444" stroke-width="1"/>
    <path d="M14 10 L16 12 L18 10" stroke="#555" stroke-width="0.5" fill="none"/>
    <path d="M12 16 L16 18 L20 16" stroke="#555" stroke-width="0.5" fill="none"/>
  </svg>`,

  'pearl': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="10" fill="#F0F0F0"/>
    <circle cx="16" cy="16" r="10" fill="url(#pearlGradient)"/>
    <circle cx="12" cy="12" r="3" fill="#FFF" fill-opacity="0.6"/>
    <defs>
      <radialGradient id="pearlGradient" cx="30%" cy="30%">
        <stop offset="0%" style="stop-color:#FFFFFF"/>
        <stop offset="100%" style="stop-color:#D3D3D3"/>
      </radialGradient>
    </defs>
  </svg>`,

  // === ESPECIALES ===
  'gold-coins': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <ellipse cx="12" cy="20" rx="8" ry="4" fill="#DAA520"/>
    <ellipse cx="12" cy="18" rx="8" ry="4" fill="#FFD700"/>
    <ellipse cx="16" cy="16" rx="8" ry="4" fill="#DAA520"/>
    <ellipse cx="16" cy="14" rx="8" ry="4" fill="#FFD700"/>
    <ellipse cx="20" cy="12" rx="8" ry="4" fill="#DAA520"/>
    <ellipse cx="20" cy="10" rx="8" ry="4" fill="#FFD700"/>
    <text x="20" y="12" font-size="6" fill="#B8860B" text-anchor="middle">$</text>
  </svg>`,

  'key': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="10" cy="10" r="6" fill="#FFD700" stroke="#B8860B" stroke-width="1"/>
    <circle cx="10" cy="10" r="3" fill="none" stroke="#B8860B" stroke-width="1"/>
    <rect x="14" y="8" width="14" height="4" fill="#FFD700" stroke="#B8860B" stroke-width="1"/>
    <rect x="24" y="12" width="4" height="6" fill="#FFD700" stroke="#B8860B" stroke-width="1"/>
    <rect x="20" y="12" width="3" height="4" fill="#FFD700" stroke="#B8860B" stroke-width="1"/>
  </svg>`,

  'key-rusty': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <circle cx="10" cy="10" r="6" fill="#8B4513" stroke="#5D3A1A" stroke-width="1"/>
    <circle cx="10" cy="10" r="3" fill="none" stroke="#5D3A1A" stroke-width="1"/>
    <rect x="14" y="8" width="14" height="4" fill="#A0522D" stroke="#5D3A1A" stroke-width="1"/>
    <rect x="24" y="12" width="4" height="6" fill="#8B4513" stroke="#5D3A1A" stroke-width="1"/>
    <rect x="20" y="12" width="3" height="4" fill="#A0522D" stroke="#5D3A1A" stroke-width="1"/>
  </svg>`,

  'scroll': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="8" y="6" width="16" height="20" fill="#F5DEB3"/>
    <ellipse cx="8" cy="8" rx="2" ry="4" fill="#DEB887"/>
    <ellipse cx="8" cy="24" rx="2" ry="4" fill="#DEB887"/>
    <ellipse cx="24" cy="8" rx="2" ry="4" fill="#DEB887"/>
    <ellipse cx="24" cy="24" rx="2" ry="4" fill="#DEB887"/>
    <line x1="10" y1="10" x2="22" y2="10" stroke="#8B4513" stroke-width="1"/>
    <line x1="10" y1="14" x2="22" y2="14" stroke="#8B4513" stroke-width="1"/>
    <line x1="10" y1="18" x2="18" y2="18" stroke="#8B4513" stroke-width="1"/>
  </svg>`,

  'amulet': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <path d="M10 4 Q16 2 22 4 L20 8 L12 8 Z" fill="#FFD700"/>
    <ellipse cx="16" cy="6" rx="4" ry="2" fill="none" stroke="#B8860B" stroke-width="1"/>
    <circle cx="16" cy="18" r="8" fill="#FFD700" stroke="#B8860B" stroke-width="2"/>
    <circle cx="16" cy="18" r="5" fill="#9932CC"/>
    <circle cx="16" cy="18" r="3" fill="#DA70D6"/>
    <circle cx="14" cy="16" r="1" fill="#FFB6C1"/>
    <path d="M16 8 L16 10" stroke="#B8860B" stroke-width="2"/>
  </svg>`,

  'unknown': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <rect x="6" y="6" width="20" height="20" fill="#404040" stroke="#606060" stroke-width="1" rx="2"/>
    <text x="16" y="22" font-size="16" fill="#808080" text-anchor="middle" font-weight="bold">?</text>
  </svg>`
};

// Mapeo de item ID a ícono
export function getItemIconType(itemId: number): ItemIconType {
  // Pociones (1-50)
  if (itemId === 1 || itemId === 2) return 'potion-red';     // Vida
  if (itemId === 3 || itemId === 4) return 'potion-blue';    // Maná
  if (itemId === 5) return 'potion-yellow';                   // Energía

  // Comida (51-100)
  if (itemId === 51) return 'apple';
  if (itemId === 52) return 'bread';
  if (itemId === 53) return 'cheese';
  if (itemId === 54) return 'meat';
  if (itemId === 55) return 'water';
  if (itemId === 56) return 'beer';
  if (itemId === 57) return 'fish';

  // Armas (101-200)
  if (itemId === 101) return 'dagger';
  if (itemId === 102 || itemId === 103) return 'sword';
  if (itemId === 104) return 'axe';
  if (itemId === 105) return 'staff';
  if (itemId === 106) return 'bow';

  // Armaduras (201-300)
  if (itemId === 201) return 'shield-wood';
  if (itemId === 202) return 'shield-iron';
  if (itemId === 203 || itemId === 204) return 'helmet';
  if (itemId === 205 || itemId === 206) return 'armor';
  if (itemId === 207) return 'boots';

  // Materiales (301-400)
  if (itemId === 301) return 'iron';
  if (itemId === 302) return 'gold-ore';
  if (itemId === 303) return 'wood';
  if (itemId === 304) return 'leather';
  if (itemId === 305) return 'cloth';
  if (itemId === 306) return 'gem-red';
  if (itemId === 307) return 'gem-blue';
  if (itemId === 308) return 'feather';
  if (itemId === 309) return 'fang';
  if (itemId === 310) return 'venom';
  if (itemId === 311) return 'bone';
  if (itemId === 312) return 'pearl';

  // Oro
  if (itemId === 400) return 'gold-coins';

  // Llaves y Quest
  if (itemId === 401) return 'key-rusty';
  if (itemId === 402 || itemId === 403) return 'key';
  if (itemId === 450) return 'scroll';
  if (itemId === 451) return 'amulet';

  return 'unknown';
}

// Obtener el SVG como data URL
export function getItemIconDataUrl(iconType: ItemIconType): string {
  const svg = ITEM_SVGS[iconType] || ITEM_SVGS['unknown'];
  return 'data:image/svg+xml;base64,' + btoa(svg);
}

// Obtener todos los tipos de íconos únicos
export function getAllItemIconTypes(): ItemIconType[] {
  return Object.keys(ITEM_SVGS) as ItemIconType[];
}
