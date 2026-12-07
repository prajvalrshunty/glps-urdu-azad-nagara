import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const testDbPath = path.resolve(__dirname, 'test.db');

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = `file:${testDbPath}`;
process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-characters-long';
process.env.ADMIN_EMAIL = 'hm.test@glpsazadnagara.edu.in';
process.env.ADMIN_PASSWORD = 'InitialTestPassword!2026';
process.env.SUBMISSION_RATE_LIMIT_MAX = '3';
process.env.LOGIN_RATE_LIMIT_MAX = '50';
