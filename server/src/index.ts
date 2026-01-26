import 'dotenv/config';
import { GameServer } from './GameServer.js';
import { serverLogger } from './utils/Logger.js';

const PORT = parseInt(process.env.PORT || '3000', 10);

const server = new GameServer(PORT);
server.start();

// Manejar señales de cierre
const shutdown = async () => {
  serverLogger.info('Cerrando servidor (señal recibida)...');
  await server.stop();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
