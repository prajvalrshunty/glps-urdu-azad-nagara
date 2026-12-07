import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const serverDir = path.resolve(rootDir, 'server');
const dbFile = path.resolve(__dirname, 'e2e.db');

if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile);

const env = {
  ...process.env,
  NODE_ENV: 'development',
  PORT: '8080',
  DATABASE_URL: `file:${dbFile}`,
  CLIENT_ORIGIN: 'http://localhost:8080',
  PUBLIC_SITE_URL: 'http://localhost:8080',
  JWT_SECRET: 'e2e-test-jwt-secret-at-least-32-characters-long',
  ADMIN_EMAIL: 'hm.e2e@glpsazadnagara.edu.in',
  ADMIN_PASSWORD: 'E2eInitialPassword!2026',
  SUBMISSION_RATE_LIMIT_MAX: '50',
  LOGIN_RATE_LIMIT_MAX: '50',
};

execSync('node scripts/prisma-cmd.mjs db push --skip-generate', {
  cwd: serverDir,
  stdio: 'inherit',
  env,
});

execSync('npx tsx prisma/seed.ts', {
  cwd: serverDir,
  stdio: 'inherit',
  env,
});

const child = spawn('node', ['dist/index.js'], {
  cwd: serverDir,
  stdio: 'inherit',
  env,
});

process.on('SIGTERM', () => child.kill('SIGTERM'));
process.on('SIGINT', () => child.kill('SIGINT'));
child.on('exit', (code) => process.exit(code ?? 0));
