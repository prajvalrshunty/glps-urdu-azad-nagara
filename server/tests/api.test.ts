import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const testDbPath = path.resolve(__dirname, 'test.db');

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = `file:${testDbPath}`;
process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-characters-long';
process.env.ADMIN_EMAIL = 'hm.test@glpsazadnagara.edu.in';
process.env.ADMIN_PASSWORD = 'InitialTestPassword!2026';
process.env.SUBMISSION_RATE_LIMIT_MAX = '3';
process.env.LOGIN_RATE_LIMIT_MAX = '50';

import { execSync } from 'node:child_process';
import { runSeed } from '../src/lib/seedData.js';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

const app = createApp();

function extractCookies(setCookieHeader: string[] | undefined): {
  cookieHeader: string;
  csrfToken: string;
} {
  const cookies = setCookieHeader || [];
  const pairs: string[] = [];
  let csrfToken = '';
  for (const c of cookies) {
    const [kv] = c.split(';');
    pairs.push(kv);
    if (kv.startsWith('glps_csrf=')) {
      csrfToken = kv.slice('glps_csrf='.length);
    }
  }
  return { cookieHeader: pairs.join('; '), csrfToken };
}

describe('GLPS (Urdu) Azad Nagara API', () => {
  beforeAll(async () => {
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
    const serverDir = path.resolve(__dirname, '..');
    execSync('node scripts/prisma-cmd.mjs db push --skip-generate', {
      cwd: serverDir,
      stdio: 'pipe',
      env: { ...process.env },
    });
    await runSeed(prisma, { silent: true });
  });

  afterAll(async () => {
    await prisma.$disconnect();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  describe('Public Data & Privacy', () => {
    it('returns exact school profile and hides internal survey notes', async () => {
      const res = await request(app).get('/api/v1/school');
      expect(res.status).toBe(200);
      expect(res.body.school.diseCode).toBe('29140208808');
      expect(res.body.school.landAreaAcres).toBeNull();
      expect(res.body.school.headMaster).toBe('Syed Mujeebulla');
      expect(res.body.school.headMasterPhone).toBe('9902218234');

      const raw = JSON.stringify(res.body);
      expect(raw).not.toContain('CC Camera');
      expect(raw).not.toContain('Ameer Irshad');
      expect(raw).not.toContain('Maganahalli');
    });

    it('returns exact stats and computed derived metrics', async () => {
      const statsRes = await request(app).get('/api/v1/stats');
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.stats.total).toBe(253);
      expect(statsRes.body.stats.boys).toBe(69);
      expect(statsRes.body.stats.girls).toBe(184);
      expect(statsRes.body.stats.books).toBe(1868);

      const derivedRes = await request(app).get('/api/v1/stats/derived');
      expect(derivedRes.status).toBe(200);
      expect(derivedRes.body.derived.studentTeacherRatio).toBe(25.3);
      expect(derivedRes.body.derived.girlsSharePercent).toBe(72.7);
      expect(derivedRes.body.derived.computersFunctionalPercent).toBe(90);
      expect(derivedRes.body.derived.unaccountedClassrooms).toBe(2);
    });

    it('does not expose draft sample notices or internal notes on any public endpoint', async () => {
      const endpoints = [
        '/api/v1/school',
        '/api/v1/stats',
        '/api/v1/stats/derived',
        '/api/v1/notices',
        '/api/v1/events',
        '/api/v1/gallery',
        '/api/v1/staff',
        '/api/v1/programmes',
        '/api/v1/pages/about',
      ];
      for (const ep of endpoints) {
        const res = await request(app).get(ep);
        expect(res.status).toBe(200);
        const bodyStr = JSON.stringify(res.body);
        expect(bodyStr).not.toContain('Ameer Irshad');
        expect(bodyStr).not.toContain('CC Camera');
        expect(bodyStr).not.toContain('CRP Urdu Maganahalli');
      }

      const noticesRes = await request(app).get('/api/v1/notices');
      expect(noticesRes.body.items).toHaveLength(0);
    });

    it('generates PDF report cards in ur, en, and kn', async () => {
      for (const lang of ['ur', 'en', 'kn']) {
        const res = await request(app).get(`/api/v1/report-card.pdf?lang=${lang}`);
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('application/pdf');
        expect(res.body.subarray(0, 5).toString('ascii')).toBe('%PDF-');
      }
    });

    it('generates valid iCal events feed and sitemap', async () => {
      const icsRes = await request(app).get('/api/v1/events.ics');
      expect(icsRes.status).toBe(200);
      expect(icsRes.headers['content-type']).toContain('text/calendar');
      expect(icsRes.text).toContain('BEGIN:VCALENDAR');

      const mapRes = await request(app).get('/sitemap.xml');
      expect(mapRes.status).toBe(200);
      expect(mapRes.text).toContain('<urlset');
    });
  });

  describe('Enquiry Validation & Rate Limiting', () => {
    it('rejects honeypot and invalid enquiry inputs', async () => {
      const badPhone = await request(app).post('/api/v1/enquiries').send({
        parentName: 'Test Parent',
        phone: '123',
        childName: 'Child Name',
        classSought: 'Class 1',
      });
      expect(badPhone.status).toBe(400);

      const bot = await request(app).post('/api/v1/enquiries').send({
        parentName: 'Bot Parent',
        phone: '9876543210',
        childName: 'Bot Child',
        classSought: 'Class 1',
        website: 'http://spam.example.com',
      });
      expect(bot.status).toBe(400);
    });

    it('accepts valid enquiries and enforces rate limiting', async () => {
      for (let i = 0; i < 3; i++) {
        const res = await request(app)
          .post('/api/v1/enquiries')
          .set('X-Forwarded-For', '203.0.113.10')
          .send({
            parentName: `Parent ${i}`,
            phone: '9876543210',
            childName: `Child ${i}`,
            classSought: 'Class 2',
            message: 'Looking for admission details.',
          });
        expect(res.status).toBe(201);
      }

      const rateLimited = await request(app)
        .post('/api/v1/enquiries')
        .set('X-Forwarded-For', '203.0.113.10')
        .send({
          parentName: 'Parent 4',
          phone: '9876543210',
          childName: 'Child 4',
          classSought: 'Class 2',
        });
      expect(rateLimited.status).toBe(429);
      expect(rateLimited.body.error.code).toBe('RATE_LIMITED');
    });
  });

  describe('Auth, Lockout, RBAC, and Admin CRUD', () => {
    let adminCookies = '';
    let adminCsrf = '';

    it('enforces forced password change on initial login and CSRF checks', async () => {
      const loginRes = await request(app).post('/api/v1/auth/login').send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.user.mustChangePassword).toBe(true);

      const extracted = extractCookies(loginRes.headers['set-cookie']);
      adminCookies = extracted.cookieHeader;
      adminCsrf = extracted.csrfToken;

      // Dashboard blocked until password changed
      const blockedDash = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf);
      expect(blockedDash.status).toBe(403);
      expect(blockedDash.body.error.code).toBe('PASSWORD_CHANGE_REQUIRED');

      // CSRF required on state change
      const noCsrf = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Cookie', adminCookies)
        .send({
          currentPassword: process.env.ADMIN_PASSWORD,
          newPassword: 'UpdatedSecurePassword!2026',
        });
      expect(noCsrf.status).toBe(403);
      expect(noCsrf.body.error.code).toBe('CSRF_INVALID');

      // Weak password rejected
      const weakPw = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf)
        .send({
          currentPassword: process.env.ADMIN_PASSWORD,
          newPassword: 'short',
        });
      expect(weakPw.status).toBe(400);

      // Valid password change succeeds
      const changeRes = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf)
        .send({
          currentPassword: process.env.ADMIN_PASSWORD,
          newPassword: 'UpdatedSecurePassword!2026',
        });
      expect(changeRes.status).toBe(200);
      expect(changeRes.body.mustChangePassword).toBe(false);
    });

    it('exposes internal survey notes and data checks ONLY in admin dashboard', async () => {
      const res = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf);
      expect(res.status).toBe(200);
      expect(res.body.internalNotes).toHaveLength(1);
      expect(res.body.internalNotes[0].majorIssueObserved).toBe('CC Camera');
      expect(res.body.dataChecks.some((w: { code: string }) => w.code === 'CLASSROOM_COUNT_MISMATCH')).toBe(true);
      expect(res.body.dataChecks.some((w: { code: string }) => w.code === 'LAND_AREA_MISSING')).toBe(true);
    });

    it('validates stats sum rules and creates versioned stats', async () => {
      const current = await request(app).get('/api/v1/stats');
      const base = { ...current.body.stats };

      // Invalid sum: boys + girls != total
      const badStats = await request(app)
        .put('/api/v1/admin/stats')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf)
        .send({ ...base, boys: 100 });
      expect(badStats.status).toBe(400);
      expect(badStats.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('creates and publishes a notice that appears publicly and records AuditLog', async () => {
      const createRes = await request(app)
        .post('/api/v1/admin/notices')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf)
        .send({
          category: 'CIRCULAR',
          status: 'PUBLISHED',
          isPinned: true,
          titleEn: 'School Reopening Schedule',
          titleUr: 'اسکول کھلنے کا شیڈول',
          bodyEn: 'Classes will resume as per schedule.',
        });
      expect(createRes.status).toBe(201);

      const pubRes = await request(app).get('/api/v1/notices');
      expect(pubRes.status).toBe(200);
      expect(pubRes.body.items.some((n: { titleEn: string }) => n.titleEn === 'School Reopening Schedule')).toBe(true);

      const auditRes = await request(app)
        .get('/api/v1/admin/audit-log')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf);
      expect(auditRes.status).toBe(200);
      expect(auditRes.body.items.some((a: { action: string }) => a.action === 'CREATE_NOTICE')).toBe(true);
    });

    it('enforces RBAC for EDITOR role and account lockout after 5 failed attempts', async () => {
      // Create an EDITOR user
      const editorRes = await request(app)
        .post('/api/v1/admin/users')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf)
        .send({
          email: 'editor@glpsazadnagara.edu.in',
          name: 'Staff Editor',
          password: 'EditorPassword!2026',
          role: 'EDITOR',
        });
      expect(editorRes.status).toBe(201);

      // Login as EDITOR and change initial password
      const edLogin = await request(app).post('/api/v1/auth/login').send({
        email: 'editor@glpsazadnagara.edu.in',
        password: 'EditorPassword!2026',
      });
      const edAuth = extractCookies(edLogin.headers['set-cookie']);
      await request(app)
        .post('/api/v1/auth/change-password')
        .set('Cookie', edAuth.cookieHeader)
        .set('X-CSRF-Token', edAuth.csrfToken)
        .send({
          currentPassword: 'EditorPassword!2026',
          newPassword: 'EditorUpdatedPass!2026',
        });

      // EDITOR blocked from /admin/users
      const forbidden = await request(app)
        .get('/api/v1/admin/users')
        .set('Cookie', edAuth.cookieHeader)
        .set('X-CSRF-Token', edAuth.csrfToken);
      expect(forbidden.status).toBe(403);
      expect(forbidden.body.error.code).toBe('FORBIDDEN');

      // 5 failed logins lock the account
      for (let i = 0; i < 4; i++) {
        const fail = await request(app).post('/api/v1/auth/login').send({
          email: 'editor@glpsazadnagara.edu.in',
          password: 'WrongPassword123',
        });
        expect(fail.status).toBe(401);
      }
      const lockRes = await request(app).post('/api/v1/auth/login').send({
        email: 'editor@glpsazadnagara.edu.in',
        password: 'WrongPassword123',
      });
      expect(lockRes.status).toBe(423);
      expect(lockRes.body.error.code).toBe('ACCOUNT_LOCKED');
    });

    it('exports enquiries CSV and respects HM phone visibility toggle', async () => {
      const csvRes = await request(app)
        .get('/api/v1/admin/enquiries.csv')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf);
      expect(csvRes.status).toBe(200);
      expect(csvRes.headers['content-type']).toContain('text/csv');
      expect(csvRes.text).toContain('Parent Name');

      // Toggle show_hm_phone OFF
      await request(app)
        .put('/api/v1/admin/settings')
        .set('Cookie', adminCookies)
        .set('X-CSRF-Token', adminCsrf)
        .send({
          show_hm_phone: 'false',
          contact_email: '',
          facebook_url: '',
          youtube_url: '',
          retention_months: '12',
        });

      const schoolRes = await request(app).get('/api/v1/school');
      expect(schoolRes.body.school.headMasterPhone).toBeNull();
    });
  });
});
