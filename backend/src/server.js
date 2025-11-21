import app from './app.js';
import http from 'http';
import { Server } from 'socket.io';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import registerChatSocket from './sockets/chat.socket.js';

async function bootstrap() {
  try {
    await connectDatabase();

    const server = http.createServer(app);

    const io = new Server(server, {
      cors: {
        origin: env.corsOrigins.length ? env.corsOrigins : '*',
        credentials: true,
      },
    });

    app.set('io', io);

    registerChatSocket(io);

    server.listen(env.port, () => {
      console.log(`🚀 Server ready at http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
}

bootstrap();
