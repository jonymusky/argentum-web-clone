import { GameServer } from './GameServer.js';

const PORT = parseInt(process.env.PORT || '3000', 10);

const server = new GameServer(PORT);
server.start();

// Manejar señales de cierre
process.on('SIGINT', () => {
  console.log('\nCerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nCerrando servidor...');
  process.exit(0);
});
