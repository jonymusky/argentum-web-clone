import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({ error: 'Database not configured' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get top players by level and kills
    const { data: characters, error } = await supabase
      .from('characters')
      .select('name, level, experience, class, race, kills, deaths, gold, last_login')
      .order('level', { ascending: false })
      .order('kills', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Leaderboard query error:', error);
      return res.status(500).json({ error: 'Database error' });
    }

    // Calculate K/D ratio for each player
    const leaderboard = (characters || []).map(c => ({
      name: c.name,
      level: c.level,
      experience: c.experience,
      class: c.class,
      race: c.race,
      kills: c.kills || 0,
      deaths: c.deaths || 0,
      kd: c.deaths > 0 ? ((c.kills || 0) / c.deaths).toFixed(2) : (c.kills || 0).toString(),
      gold: c.gold,
      lastLogin: c.last_login
    }));

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      totalPlayers: leaderboard.length,
      leaderboard
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
