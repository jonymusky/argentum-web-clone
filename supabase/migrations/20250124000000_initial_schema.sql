-- Tabla de personajes
-- Cada usuario puede tener múltiples personajes
CREATE TABLE IF NOT EXISTS characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ DEFAULT NOW(),

  -- Posición
  map_id INTEGER NOT NULL DEFAULT 1,
  position_x REAL NOT NULL DEFAULT 25,
  position_y REAL NOT NULL DEFAULT 20,

  -- Stats básicos
  level INTEGER NOT NULL DEFAULT 1,
  experience INTEGER NOT NULL DEFAULT 0,
  gold INTEGER NOT NULL DEFAULT 100,

  -- Stats de combate
  hp INTEGER NOT NULL DEFAULT 100,
  max_hp INTEGER NOT NULL DEFAULT 100,
  mana INTEGER NOT NULL DEFAULT 50,
  max_mana INTEGER NOT NULL DEFAULT 50,
  energy INTEGER NOT NULL DEFAULT 100,
  max_energy INTEGER NOT NULL DEFAULT 100,
  hunger INTEGER NOT NULL DEFAULT 100,
  thirst INTEGER NOT NULL DEFAULT 100,

  -- Stats de atributos
  strength INTEGER NOT NULL DEFAULT 10,
  agility INTEGER NOT NULL DEFAULT 10,
  intelligence INTEGER NOT NULL DEFAULT 10,
  constitution INTEGER NOT NULL DEFAULT 10,

  -- Clase y apariencia
  class VARCHAR(20) NOT NULL DEFAULT 'warrior',
  head_id INTEGER NOT NULL DEFAULT 1,
  body_id INTEGER NOT NULL DEFAULT 1,

  -- Inventario (JSON array de items)
  inventory JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Equipamiento
  equipped JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Configuraciones del jugador
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Constraints
  CONSTRAINT unique_character_name UNIQUE (name),
  CONSTRAINT valid_level CHECK (level >= 1 AND level <= 50),
  CONSTRAINT valid_stats CHECK (hp >= 0 AND mana >= 0 AND energy >= 0)
);

-- Índices para búsquedas comunes
CREATE INDEX idx_characters_user_id ON characters(user_id);
CREATE INDEX idx_characters_name ON characters(name);
CREATE INDEX idx_characters_map_id ON characters(map_id);

-- RLS (Row Level Security)
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;

-- Política: usuarios solo pueden ver/editar sus propios personajes
CREATE POLICY "Users can view own characters"
  ON characters FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own characters"
  ON characters FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own characters"
  ON characters FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own characters"
  ON characters FOR DELETE
  USING (auth.uid() = user_id);

-- Función para actualizar last_login
CREATE OR REPLACE FUNCTION update_character_last_login()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_login = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar last_login en cada update
CREATE TRIGGER trigger_update_last_login
  BEFORE UPDATE ON characters
  FOR EACH ROW
  EXECUTE FUNCTION update_character_last_login();
