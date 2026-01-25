-- Actualizar tabla de personajes para el nuevo sistema de clases y skills

-- Agregar columna de puntos de skill libres
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS free_skill_points INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS free_attribute_points INTEGER NOT NULL DEFAULT 0;

-- Crear tabla de skills del personaje
CREATE TABLE IF NOT EXISTS character_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  skill_id VARCHAR(50) NOT NULL,
  level INTEGER NOT NULL DEFAULT 0,
  experience INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_character_skill UNIQUE (character_id, skill_id),
  CONSTRAINT valid_skill_level CHECK (level >= 0 AND level <= 100)
);

-- Índices para skills
CREATE INDEX idx_character_skills_character ON character_skills(character_id);
CREATE INDEX idx_character_skills_skill ON character_skills(skill_id);

-- RLS para skills
ALTER TABLE character_skills ENABLE ROW LEVEL SECURITY;

-- Las políticas de skills se basan en la propiedad del personaje
CREATE POLICY "Users can view own character skills"
  ON character_skills FOR SELECT
  USING (
    character_id IN (
      SELECT id FROM characters WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own character skills"
  ON character_skills FOR INSERT
  WITH CHECK (
    character_id IN (
      SELECT id FROM characters WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own character skills"
  ON character_skills FOR UPDATE
  USING (
    character_id IN (
      SELECT id FROM characters WHERE user_id = auth.uid()
    )
  );

-- Crear tabla de hechizos aprendidos
CREATE TABLE IF NOT EXISTS character_spells (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  spell_id INTEGER NOT NULL,
  learned_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_character_spell UNIQUE (character_id, spell_id)
);

-- Índices para spells
CREATE INDEX idx_character_spells_character ON character_spells(character_id);

-- RLS para spells
ALTER TABLE character_spells ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own character spells"
  ON character_spells FOR SELECT
  USING (
    character_id IN (
      SELECT id FROM characters WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own character spells"
  ON character_spells FOR INSERT
  WITH CHECK (
    character_id IN (
      SELECT id FROM characters WHERE user_id = auth.uid()
    )
  );

-- Trigger para actualizar updated_at en skills
CREATE OR REPLACE FUNCTION update_skill_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_skill_timestamp
  BEFORE UPDATE ON character_skills
  FOR EACH ROW
  EXECUTE FUNCTION update_skill_timestamp();
