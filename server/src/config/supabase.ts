import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabase: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
  return !!(supabaseUrl && supabaseServiceKey);
}

export function getSupabase(): SupabaseClient {
  if (supabase) return supabase;

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      'Faltan variables de entorno SUPABASE_URL y/o SUPABASE_SERVICE_KEY.\n' +
      'Para desarrollo local:\n' +
      '1. Ejecutar: supabase start\n' +
      '2. Copiar las keys a server/.env'
    );
  }

  supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  return supabase;
}

// Cliente para autenticación de usuarios (con anon key)
let supabaseAuth: SupabaseClient | null = null;

export function getSupabaseAuth(): SupabaseClient {
  if (supabaseAuth) return supabaseAuth;

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Faltan variables de entorno SUPABASE_URL y/o SUPABASE_ANON_KEY');
  }

  supabaseAuth = createClient(supabaseUrl, supabaseAnonKey);

  return supabaseAuth;
}
