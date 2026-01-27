// Tipos para Supabase Database
// Se puede generar automáticamente con: supabase gen types typescript --local

export interface Database {
  public: {
    Tables: {
      characters: {
        Row: CharacterRow;
        Insert: CharacterInsert;
        Update: CharacterUpdate;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

export interface CharacterRow {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  last_login: string;

  // Posición
  map_id: number;
  position_x: number;
  position_y: number;

  // Stats básicos
  level: number;
  experience: number;
  gold: number;

  // Stats de combate
  hp: number;
  max_hp: number;
  mana: number;
  max_mana: number;
  energy: number;
  max_energy: number;
  hunger: number;
  thirst: number;

  // Atributos
  strength: number;
  agility: number;
  intelligence: number;
  constitution: number;
  charisma: number;

  // Clase, raza y apariencia
  class: string;
  race: string;
  head_id: number;
  body_id: number;

  // PvP status
  is_criminal: boolean;
  kills: number;
  deaths: number;

  // JSON fields
  inventory: InventoryItem[];
  equipped: EquippedItems;
  settings: PlayerSettings;
}

export interface CharacterInsert {
  user_id: string;
  name: string;
  map_id?: number;
  position_x?: number;
  position_y?: number;
  level?: number;
  experience?: number;
  gold?: number;
  hp?: number;
  max_hp?: number;
  mana?: number;
  max_mana?: number;
  energy?: number;
  max_energy?: number;
  hunger?: number;
  thirst?: number;
  strength?: number;
  agility?: number;
  intelligence?: number;
  constitution?: number;
  charisma?: number;
  class?: string;
  race?: string;
  head_id?: number;
  body_id?: number;
  is_criminal?: boolean;
  kills?: number;
  deaths?: number;
  inventory?: InventoryItem[];
  equipped?: EquippedItems;
  settings?: PlayerSettings;
}

export interface CharacterUpdate {
  map_id?: number;
  position_x?: number;
  position_y?: number;
  level?: number;
  experience?: number;
  gold?: number;
  hp?: number;
  max_hp?: number;
  mana?: number;
  max_mana?: number;
  energy?: number;
  max_energy?: number;
  hunger?: number;
  thirst?: number;
  strength?: number;
  agility?: number;
  intelligence?: number;
  constitution?: number;
  charisma?: number;
  class?: string;
  race?: string;
  head_id?: number;
  body_id?: number;
  is_criminal?: boolean;
  kills?: number;
  deaths?: number;
  inventory?: InventoryItem[];
  equipped?: EquippedItems;
  settings?: PlayerSettings;
}

export interface InventoryItem {
  itemId: number;
  quantity: number;
  slot: number;
}

export interface EquippedItems {
  weapon?: number;
  shield?: number;
  helmet?: number;
  armor?: number;
  ring?: number;
}

export interface PlayerSettings {
  musicVolume?: number;
  sfxVolume?: number;
  showDamage?: boolean;
}

// Tipo helper para queries sin tipado estricto
export type Tables = Database['public']['Tables'];
export type CharactersTable = Tables['characters'];
