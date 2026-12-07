import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { prisma } from './lib/prisma.js';
import { UPLOADS_ROOT } from './lib/upload.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
import { buildSitemapXml, publicRouter } from './routes/public.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.set('etag', 'weak');

  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
          connectSrc: ["'self'"],
          frameSrc: [
            "'self'",
            'https://www.google.com',
            'https://maps.google.com',
            'https://www.openstreetmap.org',
          ],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'self'"],
        },
      },
      hsts: env.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) {
          cb(null, true);
        } else {
          cb(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    }),
  );

  if (!env.isTest) {
    app.use(pinoHttp({ logger }));
  }

  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Uploaded assets
  fs.mkdirSync(UPLOADS_ROOT, { recursive: true });
  app.use(
    '/uploads',
    express.static(UPLOADS_ROOT, {
      maxAge: '1d',
      immutable: false,
    }),
  );

  // Root SEO endpoints
  app.get('/sitemap.xml', async (_req, res, next) => {
    try {
      const notices = await prisma.notice.findMany({
        where: { status: 'PUBLISHED' },
        select: { id: true },
      });
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.send(
        buildSitemapXml(
          env.publicSiteUrl,
          notices.map((n) => n.id),
        ),
      );
    } catch (err) {
      next(err);
    }
  });

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/v1/admin\nSitemap: ${env.publicSiteUrl}/sitemap.xml\n`,
    );
  });

  // Versioned REST API
  app.use('/api/v1', publicRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/admin', adminRouter);

  app.use('/api', notFoundHandler);

  // Serve built client in production / unified deployment
  const candidateDists = [
    path.resolve(__dirname, '..', '..', 'client', 'dist'),
    path.resolve(__dirname, '..', '..', '..', 'client', 'dist'),
    path.resolve(process.cwd(), 'client', 'dist'),
  ];
  const clientDistDir = candidateDists.find((p) => fs.existsSync(p));
  if (clientDistDir) {
    app.use(
      '/assets',
      express.static(path.join(clientDistDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
      }),
    );
    app.use(
      express.static(clientDistDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );

    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
