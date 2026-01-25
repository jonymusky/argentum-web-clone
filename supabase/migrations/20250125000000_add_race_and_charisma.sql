-- Agregar raza y carisma a personajes
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS race VARCHAR(20) NOT NULL DEFAULT 'human',
  ADD COLUMN IF NOT EXISTS charisma INTEGER NOT NULL DEFAULT 10;

-- Constraint para razas válidas
ALTER TABLE characters
  ADD CONSTRAINT valid_race CHECK (race IN ('human', 'elf', 'dark_elf', 'dwarf', 'gnome'));

-- Actualizar constraint de stats para incluir charisma
ALTER TABLE characters DROP CONSTRAINT IF EXISTS valid_stats;
ALTER TABLE characters ADD CONSTRAINT valid_stats
  CHECK (hp >= 0 AND mana >= 0 AND energy >= 0 AND
         strength >= 1 AND agility >= 1 AND intelligence >= 1 AND
         constitution >= 1 AND charisma >= 1);
