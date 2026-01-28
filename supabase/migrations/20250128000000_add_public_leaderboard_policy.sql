-- Add public read policy for leaderboard (non-sensitive fields only)
-- This allows the dashboard to show rankings without authentication

-- Create a view for public leaderboard data
CREATE OR REPLACE VIEW public_leaderboard AS
SELECT
  name,
  level,
  experience,
  class,
  race,
  kills,
  deaths,
  gold,
  last_login
FROM characters
ORDER BY level DESC, kills DESC
LIMIT 100;

-- Grant public access to the view
GRANT SELECT ON public_leaderboard TO anon;
GRANT SELECT ON public_leaderboard TO authenticated;
