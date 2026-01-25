import 'dotenv/config';
import { GameServer } from './GameServer.js';

const PORT = parseInt(process.env.PORT || '3000', 10);

const server = new GameServer(PORT);
server.start();

// Manejar señales de cierre
const shutdown = async () => {
  console.log('\nCerrando servidor...');
  await server.stop();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
