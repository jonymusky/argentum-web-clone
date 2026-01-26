import { getSupabase } from '../config/supabase.js';
import type { CharacterRow, CharacterUpdate } from '../types/database.js';
import type { CharacterStats } from '../types.js';

export interface CreateCharacterResult {
  success: boolean;
  character?: CharacterRow;
  error?: string;
}

const MAX_CHARACTERS_PER_USER = 5;

export class CharacterService {
  /**
   * Crear un nuevo personaje
   */
  async createCharacter(userId: string, name: string, stats?: CharacterStats): Promise<CreateCharacterResult> {
    try {
      const supabase = getSupabase();

      // Verificar límite de personajes por usuario
      const { count } = await supabase
        .from('characters')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (count !== null && count >= MAX_CHARACTERS_PER_USER) {
        return {
          success: false,
          error: `Máximo de ${MAX_CHARACTERS_PER_USER} personajes alcanzado`
        };
      }

      // Verificar si el nombre ya existe
      const { data: existing } = await supabase
        .from('characters')
        .select('id')
        .ilike('name', name)
        .single();

      if (existing) {
        return {
          success: false,
          error: 'Este nombre de personaje ya existe'
        };
      }

      // Preparar datos de inserción
      const insertData: Record<string, unknown> = {
        user_id: userId,
        name: name.trim()
      };

      // Si se proporcionaron stats, usarlos
      if (stats) {
        insertData.race = stats.race;
        insertData.class = stats.class;
        insertData.strength = stats.strength;
        insertData.agility = stats.agility;
        insertData.intelligence = stats.intelligence;
        insertData.charisma = stats.charisma;
        insertData.constitution = stats.constitution;
        insertData.hp = stats.maxHp;
        insertData.max_hp = stats.maxHp;
        insertData.mana = stats.maxMana;
        insertData.max_mana = stats.maxMana;
      }

      // Crear el personaje
      const { data, error } = await supabase
        .from('characters')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('[Character] Error creando personaje:', error);
        return {
          success: false,
          error: error.message.includes('unique')
            ? 'Este nombre de personaje ya existe'
            : 'Error al crear personaje'
        };
      }

      console.log(`[Character] Personaje creado: ${name} (${stats?.race || 'human'} ${stats?.class || 'warrior'})`);

      return {
        success: true,
        character: data as CharacterRow
      };
    } catch (err) {
      console.error('[Character] Error:', err);
      return {
        success: false,
        error: 'Error interno del servidor'
      };
    }
  }

  /**
   * Obtener personajes de un usuario
   */
  async getCharactersByUser(userId: string): Promise<CharacterRow[]> {
    try {
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('characters')
        .select('*')
        .eq('user_id', userId)
        .order('last_login', { ascending: false });

      if (error) {
        console.error('[Character] Error obteniendo personajes:', error);
        return [];
      }

      return (data || []) as CharacterRow[];
    } catch (err) {
      console.error('[Character] Error:', err);
      return [];
    }
  }

  /**
   * Obtener un personaje por ID
   */
  async getCharacterById(characterId: string, userId: string): Promise<CharacterRow | null> {
    try {
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('characters')
        .select('*')
        .eq('id', characterId)
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        return null;
      }

      return data as CharacterRow;
    } catch (err) {
      console.error('[Character] Error:', err);
      return null;
    }
  }

  /**
   * Guardar estado del personaje
   */
  async saveCharacter(characterId: string, update: CharacterUpdate): Promise<boolean> {
    try {
      const supabase = getSupabase();

      const { error } = await supabase
        .from('characters')
        .update(update)
        .eq('id', characterId);

      if (error) {
        console.error('[Character] Error guardando personaje:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('[Character] Error:', err);
      return false;
    }
  }

  /**
   * Eliminar un personaje
   */
  async deleteCharacter(characterId: string, userId: string): Promise<boolean> {
    try {
      const supabase = getSupabase();

      const { error } = await supabase
        .from('characters')
        .delete()
        .eq('id', characterId)
        .eq('user_id', userId);

      if (error) {
        console.error('[Character] Error eliminando personaje:', error);
        return false;
      }

      console.log(`[Character] Personaje eliminado: ${characterId}`);
      return true;
    } catch {
      return false;
    }
  }
}

// Singleton
export const characterService = new CharacterService();
