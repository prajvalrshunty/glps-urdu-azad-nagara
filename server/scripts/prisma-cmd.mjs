import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(__dirname, '..');
const rootEnvPath = path.resolve(serverDir, '..', '.env');
const serverEnvPath = path.resolve(serverDir, '.env');

if (fs.existsSync(rootEnvPath)) dotenv.config({ path: rootEnvPath });
if (fs.existsSync(serverEnvPath)) dotenv.config({ path: serverEnvPath });

const dbUrl = process.env.DATABASE_URL || '';
const isSqlite = dbUrl.startsWith('file:');

const pgSchemaPath = path.resolve(serverDir, 'prisma', 'schema.prisma');
const sqliteSchemaPath = path.resolve(serverDir, 'prisma', 'schema.sqlite.prisma');

if (isSqlite) {
  const pgContent = fs.readFileSync(pgSchemaPath, 'utf8');
  const sqliteContent = pgContent.replace(
    /provider\s*=\s*"postgresql"/,
    'provider = "sqlite"',
  );
  fs.writeFileSync(sqliteSchemaPath, sqliteContent, 'utf8');
}

const schemaArg = isSqlite ? sqliteSchemaPath : pgSchemaPath;
const args = process.argv.slice(2).join(' ');
const cmd = `npx prisma ${args} --schema "${schemaArg}"`;

console.log(`[prisma-cmd] Using ${isSqlite ? 'SQLite' : 'PostgreSQL'} schema: ${cmd}`);
execSync(cmd, { stdio: 'inherit', cwd: serverDir });
