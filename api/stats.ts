import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'public, max-age=30'); // Cache for 30 seconds

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Try to get online players from the game server
  const gameServerUrl = process.env.GAME_SERVER_URL;
  let onlineCount = 0;

  if (gameServerUrl) {
    try {
      const response = await fetch(`${gameServerUrl}/api/online`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        onlineCount = data.count || 0;
      }
    } catch (error) {
      console.error('Failed to fetch from game server:', error);
    }
  }

  // Return simple stats for landing page
  return res.status(200).json({
    online: onlineCount,
    timestamp: new Date().toISOString()
  });
}
