-- Add criminal status field to characters table
-- Players who attack innocent players become criminals (red name)

ALTER TABLE characters
ADD COLUMN IF NOT EXISTS is_criminal BOOLEAN NOT NULL DEFAULT false;

-- Add comment for documentation
COMMENT ON COLUMN characters.is_criminal IS 'Whether the character is a criminal (attacked innocent players). Criminals have red names.';
