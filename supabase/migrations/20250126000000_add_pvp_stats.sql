-- Add PvP statistics columns to characters table
ALTER TABLE characters ADD COLUMN IF NOT EXISTS kills INTEGER NOT NULL DEFAULT 0;
ALTER TABLE characters ADD COLUMN IF NOT EXISTS deaths INTEGER NOT NULL DEFAULT 0;

-- Add constraint for valid values
ALTER TABLE characters ADD CONSTRAINT valid_kills CHECK (kills >= 0);
ALTER TABLE characters ADD CONSTRAINT valid_deaths CHECK (deaths >= 0);

-- Index for leaderboard queries
CREATE INDEX IF NOT EXISTS idx_characters_kills ON characters(kills DESC);
CREATE INDEX IF NOT EXISTS idx_characters_level ON characters(level DESC);
