import type { VercelRequest, VercelResponse } from '@vercel/node';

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

  // Try to get online players from the game server
  const gameServerUrl = process.env.GAME_SERVER_URL;

  if (gameServerUrl) {
    try {
      const response = await fetch(`${gameServerUrl}/api/online`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        return res.status(200).json(data);
      }
    } catch (error) {
      console.error('Failed to fetch from game server:', error);
    }
  }

  // Fallback: return empty list (game server not configured or unreachable)
  return res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    count: 0,
    players: [],
    note: 'Game server not connected - showing database players only'
  });
}
