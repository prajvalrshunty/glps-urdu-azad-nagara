import crypto from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { generateEventsIcs } from '../lib/ics.js';
import { sendSchoolNotification } from '../lib/mailer.js';
import { generateReportCardPdf, type ReportLang } from '../lib/pdf.js';
import { prisma } from '../lib/prisma.js';
import { sanitizePlainText } from '../lib/sanitize.js';
import { computeDerivedMetrics } from '../lib/stats.js';
import { AppError } from '../middleware/error.js';
import { contactSchema, enquirySchema } from '../schemas/validation.js';

export const publicRouter = Router();

export const submissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.SUBMISSION_RATE_LIMIT_MAX || 5),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many submissions from this connection. Please wait 15 minutes and try again.',
    },
  },
});

function hashIp(ip: string | undefined): string | null {
  if (!ip) return null;
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

publicRouter.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/health')) {
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  }
  next();
});

publicRouter.get('/health', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch (err) {
    next(err);
  }
});

async function getSettingsMap(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

publicRouter.get('/school', async (_req, res, next) => {
  try {
    const [school, settings] = await Promise.all([
      prisma.school.findUnique({ where: { id: 1 } }),
      getSettingsMap(),
    ]);
    if (!school) {
      throw new AppError(404, 'SCHOOL_NOT_FOUND', 'School profile not initialized.');
    }

    const showHmPhone = settings.show_hm_phone !== 'false';
    res.json({
      school: {
        ...school,
        headMasterPhone: showHmPhone ? school.headMasterPhone : null,
      },
      settings: {
        showHmPhone,
        contactEmail: settings.contact_email || null,
        facebookUrl: settings.facebook_url || null,
        youtubeUrl: settings.youtube_url || null,
        retentionMonths: Number(settings.retention_months || '12'),
      },
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/stats', async (_req, res, next) => {
  try {
    const stats = await prisma.stats.findFirst({ where: { isCurrent: true } });
    if (!stats) {
      throw new AppError(404, 'STATS_NOT_FOUND', 'School statistics not initialized.');
    }
    res.json({ stats });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/stats/derived', async (_req, res, next) => {
  try {
    const [stats, school] = await Promise.all([
      prisma.stats.findFirst({ where: { isCurrent: true } }),
      prisma.school.findUnique({ where: { id: 1 } }),
    ]);
    if (!stats) {
      throw new AppError(404, 'STATS_NOT_FOUND', 'School statistics not initialized.');
    }
    res.json({ derived: computeDerivedMetrics(stats, school) });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/notices', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 10)));
    const category =
      typeof req.query.category === 'string' && req.query.category !== 'ALL'
        ? req.query.category.toUpperCase()
        : undefined;

    const where = {
      status: 'PUBLISHED',
      ...(category ? { category } : {}),
    };

    const [items, total] = await Promise.all([
      prisma.notice.findMany({
        where,
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.notice.count({ where }),
    ]);

    res.json({
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/notices/:id', async (req, res, next) => {
  try {
    const raw = req.params.id;
    const numericId = Number(raw);
    const notice = Number.isInteger(numericId)
      ? await prisma.notice.findFirst({ where: { id: numericId, status: 'PUBLISHED' } })
      : await prisma.notice.findFirst({ where: { slug: raw, status: 'PUBLISHED' } });

    if (!notice) {
      throw new AppError(404, 'NOTICE_NOT_FOUND', 'Notice not found.');
    }
    res.json({ notice });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/events', async (req, res, next) => {
  try {
    const filter = typeof req.query.filter === 'string' ? req.query.filter : 'all';
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const where =
      filter === 'upcoming'
        ? { status: 'PUBLISHED', startDate: { gte: startOfToday } }
        : filter === 'past'
          ? { status: 'PUBLISHED', startDate: { lt: startOfToday } }
          : { status: 'PUBLISHED' };

    const items = await prisma.event.findMany({
      where,
      orderBy: { startDate: filter === 'past' ? 'desc' : 'asc' },
    });

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/events.ics', async (_req, res, next) => {
  try {
    const events = await prisma.event.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { startDate: 'asc' },
    });
    const ics = generateEventsIcs(events, env.publicSiteUrl);
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="glps-azad-nagara-events.ics"');
    res.send(ics);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/gallery', async (_req, res, next) => {
  try {
    const albums = await prisma.galleryAlbum.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ eventDate: 'desc' }, { createdAt: 'desc' }],
      include: {
        images: {
          where: { consentConfirmed: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
    res.json({ items: albums });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/staff', async (_req, res, next) => {
  try {
    const [items, stats] = await Promise.all([
      prisma.staffMember.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: [{ isHeadMaster: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
      }),
      prisma.stats.findFirst({
        where: { isCurrent: true },
        select: {
          teachers: true,
          sanctionedPosts: true,
          vacantPosts: true,
          contractGuestTeachers: true,
        },
      }),
    ]);
    res.json({ items, summary: stats });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/programmes', async (_req, res, next) => {
  try {
    const items = await prisma.programme.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/pages/:slug', async (req, res, next) => {
  try {
    const page = await prisma.page.findFirst({
      where: { slug: req.params.slug, status: 'PUBLISHED' },
    });
    if (!page) {
      throw new AppError(404, 'PAGE_NOT_FOUND', 'Page not found.');
    }
    res.json({ page });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/report-card.pdf', async (req, res, next) => {
  try {
    const rawLang = String(req.query.lang || 'en').toLowerCase();
    const lang: ReportLang =
      rawLang === 'en' || rawLang === 'kn' || rawLang === 'ur' ? rawLang : 'en';

    const [school, stats] = await Promise.all([
      prisma.school.findUnique({ where: { id: 1 } }),
      prisma.stats.findFirst({ where: { isCurrent: true } }),
    ]);

    if (!school || !stats) {
      throw new AppError(404, 'DATA_NOT_FOUND', 'School data not initialized.');
    }

    const pdfBuffer = await generateReportCardPdf(school, stats, lang);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="glps-azad-nagara-report-card-${lang}.pdf"`,
    );
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/og-image.svg', async (_req, res, next) => {
  try {
    const school = await prisma.school.findUnique({ where: { id: 1 } });
    const nameEn = (school?.nameEn || 'GLPS (URDU) - AZAD NAGARA, W.NO 6')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;');
    const dise = school?.diseCode || '29140208808';

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#050505"/>
      <stop offset="100%" stop-color="#171717"/>
    </linearGradient>
    <pattern id="motif" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M30 0 L60 30 L30 60 L0 30 Z" fill="none" stroke="#d4a135" stroke-opacity="0.14" stroke-width="1.5"/>
      <circle cx="30" cy="30" r="8" fill="none" stroke="#d4a135" stroke-opacity="0.14" stroke-width="1.5"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#motif)"/>
  <rect x="48" y="48" width="1104" height="534" rx="24" fill="none" stroke="#d4a135" stroke-width="3" stroke-opacity="0.65"/>
  <text x="90" y="150" fill="#ecd799" font-family="Arial, sans-serif" font-size="26" font-weight="bold">GOVERNMENT LOWER PRIMARY SCHOOL (URDU)</text>
  <text x="90" y="255" fill="#ffffff" font-family="Arial, sans-serif" font-size="48" font-weight="bold">${nameEn}</text>
  <text x="90" y="330" fill="#d5ece0" font-family="Arial, sans-serif" font-size="30">Davanagere (North) Block • Davanagere South Constituency • Karnataka</text>
  <rect x="90" y="420" width="320" height="64" rx="12" fill="#d4a135"/>
  <text x="250" y="461" text-anchor="middle" fill="#0f3428" font-family="Arial, sans-serif" font-size="26" font-weight="bold">DISE: ${dise}</text>
  <text x="90" y="545" fill="#aed9c3" font-family="Arial, sans-serif" font-size="22">Urdu • English • Kannada | School Community Website</text>
</svg>`;
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.send(svg);
  } catch (err) {
    next(err);
  }
});

publicRouter.post('/enquiries', submissionLimiter, async (req, res, next) => {
  try {
    const parsed = enquirySchema.parse(req.body);
    if (parsed.website && parsed.website.length > 0) {
      throw new AppError(400, 'INVALID_SUBMISSION', 'Invalid form submission.');
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        parentName: sanitizePlainText(parsed.parentName),
        phone: sanitizePlainText(parsed.phone),
        childName: sanitizePlainText(parsed.childName),
        classSought: parsed.classSought,
        message: parsed.message ? sanitizePlainText(parsed.message) : null,
        ipHash: hashIp(req.ip),
      },
    });

    await sendSchoolNotification(
      `New Admission Enquiry (${enquiry.classSought})`,
      `Parent: ${enquiry.parentName}\nPhone: ${enquiry.phone}\nChild: ${enquiry.childName}\nClass Sought: ${enquiry.classSought}\nMessage: ${enquiry.message || '-'}\nSubmitted: ${enquiry.createdAt.toISOString()}`,
    );

    res.status(201).json({
      message: 'Admission enquiry submitted successfully.',
      id: enquiry.id,
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.post('/contact', submissionLimiter, async (req, res, next) => {
  try {
    const parsed = contactSchema.parse(req.body);
    if (parsed.website && parsed.website.length > 0) {
      throw new AppError(400, 'INVALID_SUBMISSION', 'Invalid form submission.');
    }

    const msg = await prisma.contactMessage.create({
      data: {
        name: sanitizePlainText(parsed.name),
        phone: parsed.phone ? sanitizePlainText(parsed.phone) : null,
        email: parsed.email ? sanitizePlainText(parsed.email) : null,
        subject: sanitizePlainText(parsed.subject),
        message: sanitizePlainText(parsed.message),
        ipHash: hashIp(req.ip),
      },
    });

    await sendSchoolNotification(
      `New Contact Message: ${msg.subject}`,
      `From: ${msg.name}\nPhone: ${msg.phone || '-'}\nEmail: ${msg.email || '-'}\nSubject: ${msg.subject}\n\n${msg.message}`,
    );

    res.status(201).json({
      message: 'Your message has been received by the school.',
      id: msg.id,
    });
  } catch (err) {
    next(err);
  }
});

export function buildSitemapXml(siteUrl: string, noticeIds: number[]): string {
  const routes = [
    '/',
    '/about',
    '/report-card',
    '/facilities',
    '/staff',
    '/programmes',
    '/notices',
    '/events',
    '/gallery',
    '/admissions',
    '/contact',
    '/privacy',
    '/terms',
    '/accessibility',
    ...noticeIds.map((id) => `/notices/${id}`),
  ];

  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${siteUrl}${r}</loc>
    <xhtml:link rel="alternate" hreflang="ur" href="${siteUrl}${r}?lang=ur"/>
    <xhtml:link rel="alternate" hreflang="en" href="${siteUrl}${r}?lang=en"/>
    <xhtml:link rel="alternate" hreflang="kn" href="${siteUrl}${r}?lang=kn"/>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`;
}

publicRouter.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const notices = await prisma.notice.findMany({
      where: { status: 'PUBLISHED' },
      select: { id: true },
    });
    const xml = buildSitemapXml(
      env.publicSiteUrl,
      notices.map((n) => n.id),
    );
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/v1/admin\nSitemap: ${env.publicSiteUrl}/sitemap.xml\n`,
  );
});
