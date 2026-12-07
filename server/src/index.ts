import { runSeed } from './lib/seedData.js';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { prisma } from './lib/prisma.js';

async function bootstrap() {
  try {
    // Auto-seed on first run if database is empty
    const schoolExists = await prisma.school.findUnique({ where: { id: 1 } });
    if (!schoolExists) {
      logger.info('Empty database detected — running initial seed...');
      await runSeed(prisma, { silent: false });
    }

    const app = createApp();
    const server = app.listen(env.port, () => {
      logger.info(`GLPS (Urdu) Azad Nagara server listening on port ${env.port}`);
    });

    const shutdown = async () => {
      logger.info('Shutting down server...');
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
}

bootstrap();
