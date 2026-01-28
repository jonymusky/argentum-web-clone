import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

const DEMO_LEADERBOARD = [
  { name: 'DemoWarrior', level: 45, experience: 125000, class: 'warrior', race: 'human', kills: 150, deaths: 23, kd: '6.52', gold: 50000 },
  { name: 'MagicMaster', level: 42, experience: 98000, class: 'mage', race: 'elf', kills: 89, deaths: 45, kd: '1.98', gold: 35000 },
  { name: 'HolyPaladin', level: 38, experience: 72000, class: 'paladin', race: 'human', kills: 67, deaths: 12, kd: '5.58', gold: 42000 },
  { name: 'ShadowKiller', level: 35, experience: 55000, class: 'assassin', race: 'dark_elf', kills: 230, deaths: 89, kd: '2.58', gold: 28000 },
  { name: 'ForestDruid', level: 30, experience: 40000, class: 'druid', race: 'elf', kills: 45, deaths: 30, kd: '1.50', gold: 22000 }
];

function demoResponse(note: string) {
  return {
    success: true,
    timestamp: new Date().toISOString(),
    totalPlayers: DEMO_LEADERBOARD.length,
    note,
    leaderboard: DEMO_LEADERBOARD
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
    return res.status(200).json(demoResponse('Database not configured - showing demo data'));
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Try public_leaderboard view first, fallback to characters table
    let characters;
    let error;

    // First try the public view (no RLS)
    const viewResult = await supabase
      .from('public_leaderboard')
      .select('name, level, experience, class, race, kills, deaths, gold, last_login')
      .limit(50);

    if (viewResult.error) {
      // Fallback to characters table (requires service key to bypass RLS)
      console.log('View not found, trying characters table:', viewResult.error.message);
      const tableResult = await supabase
        .from('characters')
        .select('name, level, experience, class, race, kills, deaths, gold, last_login')
        .order('level', { ascending: false })
        .order('kills', { ascending: false })
        .limit(50);
      characters = tableResult.data;
      error = tableResult.error;
    } else {
      characters = viewResult.data;
      error = viewResult.error;
    }

    if (error) {
      console.error('Leaderboard query error:', error.message, error.details, error.hint);
      return res.status(200).json(demoResponse(`Database error: ${error.message}`));
    }

    if (!characters || characters.length === 0) {
      return res.status(200).json(demoResponse('No players yet - showing demo data'));
    }

    const leaderboard = characters.map(c => ({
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
    return res.status(200).json(demoResponse('Server error - showing demo data'));
  }
}
