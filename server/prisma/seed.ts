import { PrismaClient } from '@prisma/client';
import { runSeed } from '../src/lib/seedData.js';

const prisma = new PrismaClient();
runSeed(prisma)
  .then(async () => {
    await prisma.$disconnect();
    console.log('Seed completed successfully.');
  })
  .catch(async (err) => {
    console.error('Seed failed:', err);
    await prisma.$disconnect();
    process.exit(1);
  });
